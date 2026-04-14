/**
 * OpenAPI 3 — Core app APIs backed by MongoDB (auth, users, gold rate, KYC, transactions, withdrawals, wallet).
 * Bearer JWT: only GET /api/auth/profile. All other routes here are open (no token).
 */

const bearer = [{ bearerAuth: [] }];

const okJson = {
    '200': {
        description: 'OK',
        content: {
            'application/json': {
                schema: { type: 'object', additionalProperties: true },
            },
        },
    },
};

const listJson = {
    '200': {
        description: 'OK',
        content: {
            'application/json': {
                schema: { type: 'array', items: { type: 'object' } },
            },
        },
    },
};

const err401 = { '401': { description: 'Unauthorized' } };
const err404 = { '404': { description: 'Not found' } };

const created = {
    '201': {
        description: 'Created',
        content: {
            'application/json': {
                schema: { $ref: '#/components/schemas/UserDoc' },
            },
        },
    },
};

const deleted = {
    '200': {
        description: 'Deleted',
        content: {
            'application/json': {
                schema: {
                    type: 'object',
                    properties: {
                        message: { type: 'string' },
                        id: { type: 'string' },
                    },
                },
            },
        },
    },
};

module.exports = {
    openapi: '3.0.3',
    info: {
        title: 'Swarna-Sakhi — Core API (MongoDB)',
        version: '1.0.0',
        description: [
            '**Single `users` collection** — app profile + Augmont `uniqueId`, `augmontData`, sync time. No separate Augmont user table.',
            '',
            'Collections: **admins** (login only), **users**, **goldrates**, **kycs**, **transactions**, **withdrawals**; wallet adjusts **users.walletBalance**.',
            '',
            '**Auth:** `POST /api/auth/login` (public). **`GET /api/auth/profile`** requires **Bearer JWT**. All other routes in this spec are **open** (no token).',
        ].join('\n'),
    },
    servers: [
        {
            url: 'http://localhost:5001',
            description:
                'Static default; `/api-docs` replaces servers from the request host or `PUBLIC_API_BASE_URL`',
        },
    ],
    tags: [
        { name: 'App — Auth', description: 'Admin login & profile (`admins`)' },
        {
            name: 'App — Users',
            description: 'One `users` collection: app fields + Augmont `uniqueId`',
        },
        { name: 'App — Gold rate', description: 'Gold rate rows (`goldrates`)' },
        { name: 'App — KYC', description: 'KYC submissions (`kycs`)' },
        { name: 'App — Transactions', description: 'Buy/sell transactions (`transactions`)' },
        { name: 'App — Withdrawals', description: 'Withdrawals (`withdrawals`)' },
        { name: 'App — Wallet', description: 'Manual wallet balance adjust (updates `users`)' },
    ],
    paths: {
        '/api/auth/login': {
            post: {
                tags: ['App — Auth'],
                summary: 'Admin login',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/LoginBody' },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Token returned',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        _id: { type: 'string' },
                                        name: { type: 'string' },
                                        email: { type: 'string' },
                                        role: { type: 'string' },
                                        token: { type: 'string' },
                                    },
                                },
                            },
                        },
                    },
                    '401': { description: 'Invalid credentials' },
                },
            },
        },
        '/api/auth/profile': {
            get: {
                tags: ['App — Auth'],
                summary: 'Current admin profile',
                security: bearer,
                responses: { ...okJson, ...err401 },
            },
        },

        '/api/users': {
            get: {
                tags: ['App — Users'],
                summary: 'List users (`users` collection)',
                responses: { ...listJson },
            },
            post: {
                tags: ['App — Users'],
                summary: 'Create user',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/UserCreateBody' },
                        },
                    },
                },
                responses: { ...created, '400': { description: 'Validation error' } },
            },
        },
        '/api/users/by-unique/{uniqueId}': {
            get: {
                tags: ['App — Users'],
                summary: 'Get user by Augmont `uniqueId`',
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: { ...okJson, ...err404 },
            },
        },
        '/api/users/{id}/status': {
            put: {
                tags: ['App — Users'],
                summary: 'Update user blocked status',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/UserStatusBody',
                            },
                        },
                    },
                },
                responses: { ...okJson, ...err404 },
            },
        },
        '/api/users/{id}': {
            get: {
                tags: ['App — Users'],
                summary: 'Get user by MongoDB id',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: { ...okJson, ...err404 },
            },
            put: {
                tags: ['App — Users'],
                summary: 'Update user (partial)',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                requestBody: {
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/UserUpdateBody' },
                        },
                    },
                },
                responses: { ...okJson, ...err404 },
            },
            delete: {
                tags: ['App — Users'],
                summary: 'Delete user',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: { ...deleted, ...err404 },
            },
        },

        '/api/gold-rate': {
            get: {
                tags: ['App — Gold rate'],
                summary: 'Latest gold rate record',
                responses: { ...okJson },
            },
            post: {
                tags: ['App — Gold rate'],
                summary: 'Create gold rate row',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/GoldRateBody',
                            },
                        },
                    },
                },
                responses: { ...okJson, '201': { description: 'Created' } },
            },
        },

        '/api/kyc/pending': {
            get: {
                tags: ['App — KYC'],
                summary: 'List pending KYC',
                responses: { ...listJson },
            },
        },
        '/api/kyc/{id}': {
            put: {
                tags: ['App — KYC'],
                summary: 'Approve / reject KYC',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/KYCStatusBody',
                            },
                        },
                    },
                },
                responses: { ...okJson, ...err404 },
            },
        },

        '/api/transactions': {
            get: {
                tags: ['App — Transactions'],
                summary: 'List all transactions',
                responses: { ...listJson },
            },
        },

        '/api/withdrawals': {
            get: {
                tags: ['App — Withdrawals'],
                summary: 'List withdrawals',
                responses: { ...listJson },
            },
        },
        '/api/withdrawals/{id}': {
            put: {
                tags: ['App — Withdrawals'],
                summary: 'Approve / reject withdrawal',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/WithdrawalStatusBody',
                            },
                        },
                    },
                },
                responses: { ...okJson, ...err404 },
            },
        },

        '/api/wallet/adjust': {
            post: {
                tags: ['App — Wallet'],
                summary: 'Credit or debit user wallet',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/WalletAdjustBody',
                            },
                        },
                    },
                },
                responses: { ...okJson, ...err404 },
            },
        },
    },
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'Admin JWT for `GET /api/auth/profile` only (`POST /api/auth/login`)',
            },
        },
        schemas: {
            LoginBody: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string', format: 'password' },
                },
            },
            UserStatusBody: {
                type: 'object',
                required: ['isBlocked'],
                properties: {
                    isBlocked: { type: 'boolean' },
                },
            },
            UserCreateBody: {
                type: 'object',
                required: ['name', 'mobile', 'email'],
                properties: {
                    name: { type: 'string' },
                    mobile: { type: 'string' },
                    email: { type: 'string', format: 'email' },
                    uniqueId: {
                        type: 'string',
                        description: 'Augmont merchant user id when known',
                    },
                    goldBalance: { type: 'number' },
                    walletBalance: { type: 'number' },
                    mpin: { type: 'string' },
                    kycStatus: {
                        type: 'string',
                        enum: ['pending', 'approved', 'rejected', 'none'],
                    },
                    lastAugmontSyncAt: { type: 'string', format: 'date-time' },
                    augmontData: { type: 'object', additionalProperties: true },
                },
            },
            UserUpdateBody: {
                type: 'object',
                properties: {
                    name: { type: 'string' },
                    mobile: { type: 'string' },
                    email: { type: 'string' },
                    uniqueId: { type: 'string' },
                    goldBalance: { type: 'number' },
                    walletBalance: { type: 'number' },
                    isBlocked: { type: 'boolean' },
                    mpin: { type: 'string' },
                    kycStatus: {
                        type: 'string',
                        enum: ['pending', 'approved', 'rejected', 'none'],
                    },
                    lastAugmontSyncAt: { type: 'string', format: 'date-time' },
                    augmontData: { type: 'object', additionalProperties: true },
                },
            },
            GoldRateBody: {
                type: 'object',
                required: ['baseRate', 'adminMargin'],
                properties: {
                    baseRate: { type: 'number' },
                    adminMargin: { type: 'number' },
                },
                description:
                    'Server sets buyRate = baseRate + adminMargin, sellRate = baseRate.',
            },
            KYCStatusBody: {
                type: 'object',
                required: ['status'],
                properties: {
                    status: {
                        type: 'string',
                        enum: ['pending', 'approved', 'rejected'],
                    },
                    rejectionReason: { type: 'string' },
                },
            },
            WithdrawalStatusBody: {
                type: 'object',
                required: ['status'],
                properties: {
                    status: {
                        type: 'string',
                        enum: ['pending', 'approved', 'rejected'],
                    },
                    remarks: { type: 'string' },
                    paymentRef: { type: 'string' },
                },
            },
            WalletAdjustBody: {
                type: 'object',
                required: ['userId', 'amount', 'type'],
                properties: {
                    userId: { type: 'string' },
                    amount: { type: 'number' },
                    type: { type: 'string', enum: ['credit', 'debit'] },
                    remarks: { type: 'string' },
                },
            },
            /** Document shape for `users` collection (response from GET /api/users) */
            UserDoc: {
                type: 'object',
                properties: {
                    _id: { type: 'string' },
                    name: { type: 'string' },
                    mobile: { type: 'string' },
                    email: { type: 'string' },
                    goldBalance: { type: 'number' },
                    walletBalance: { type: 'number' },
                    isBlocked: { type: 'boolean' },
                    kycStatus: {
                        type: 'string',
                        enum: ['pending', 'approved', 'rejected', 'none'],
                        description: 'Same as kycVerificationStatus',
                    },
                    kycVerificationStatus: {
                        type: 'string',
                        enum: ['pending', 'approved', 'rejected', 'none'],
                        description:
                            'KYC verification status (mirror of kycStatus on user)',
                    },
                    mpin: { type: 'string' },
                    uniqueId: {
                        type: 'string',
                        description: 'Augmont merchant unique id',
                    },
                    lastAugmontSyncAt: { type: 'string', format: 'date-time' },
                    augmontData: { type: 'object', additionalProperties: true },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' },
                },
            },
        },
    },
};
