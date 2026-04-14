/**
 * OpenAPI 3 — MongoDB-backed app data (News, Orders, Notifications). Users → Core API `/api/users`.
 * These routes are open (no Bearer token).
 */

const okList = {
    '200': {
        description: 'OK',
        content: {
            'application/json': {
                schema: { type: 'array', items: { type: 'object' } },
            },
        },
    },
};

const okOne = {
    '200': {
        description: 'OK',
        content: {
            'application/json': {
                schema: { type: 'object', additionalProperties: true },
            },
        },
    },
};

const created = {
    '201': {
        description: 'Created',
        content: {
            'application/json': {
                schema: { type: 'object', additionalProperties: true },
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

const err404 = { '404': { description: 'Not found' } };

module.exports = {
    openapi: '3.0.3',
    info: {
        title: 'Swarna-Sakhi — App data (MongoDB)',
        version: '1.0.0',
        description: [
            '**Collections (this file):** `news`, `orders`, `notifications`. **Users** (single `users` collection, incl. Augmont `uniqueId`) are under **Core API** → `/api/users`.',
            '',
            '- **News**, **Orders**, **Notifications** — all listed routes are **open** (no JWT).',
            '',
            '**Base path:** `/api/news`, `/api/orders`, `/api/notifications`',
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
        {
            name: 'App — News',
            description: 'CMS news (`news` collection)',
        },
        {
            name: 'App — Orders',
            description: 'Local order records (`orders` collection)',
        },
        {
            name: 'App — Notifications',
            description: 'Stored notifications (`notifications` collection)',
        },
    ],
    paths: {
        '/api/news': {
            get: {
                tags: ['App — News'],
                summary: 'List news',
                parameters: [
                    {
                        name: 'publishedOnly',
                        in: 'query',
                        schema: { type: 'boolean' },
                        description: 'If true, only `isPublished: true`',
                    },
                ],
                responses: { ...okList, '500': { description: 'Server error' } },
            },
            post: {
                tags: ['App — News'],
                summary: 'Create news (admin)',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/NewsInput' },
                        },
                    },
                },
                responses: {
                    ...created,
                    '400': { description: 'Validation error' },
                },
            },
        },
        '/api/news/{id}': {
            get: {
                tags: ['App — News'],
                summary: 'Get news by MongoDB id',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: { ...okOne, ...err404 },
            },
            put: {
                tags: ['App — News'],
                summary: 'Update news (admin)',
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
                            schema: { $ref: '#/components/schemas/NewsInput' },
                        },
                    },
                },
                responses: { ...okOne, ...err404 },
            },
            delete: {
                tags: ['App — News'],
                summary: 'Delete news (admin)',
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

        '/api/orders': {
            get: {
                tags: ['App — Orders'],
                summary: 'List orders (admin)',
                parameters: [
                    {
                        name: 'userId',
                        in: 'query',
                        schema: { type: 'string' },
                    },
                    {
                        name: 'orderType',
                        in: 'query',
                        schema: {
                            type: 'string',
                            enum: [
                                'buy',
                                'sell',
                                'redeem',
                                'transfer',
                                'fd',
                                'withdraw',
                                'other',
                            ],
                        },
                    },
                    {
                        name: 'status',
                        in: 'query',
                        schema: {
                            type: 'string',
                            enum: [
                                'pending',
                                'completed',
                                'failed',
                                'cancelled',
                            ],
                        },
                    },
                    {
                        name: 'augmontUniqueId',
                        in: 'query',
                        schema: { type: 'string' },
                    },
                ],
                responses: { ...okList },
            },
            post: {
                tags: ['App — Orders'],
                summary: 'Create order (admin)',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/OrderInput' },
                        },
                    },
                },
                responses: { ...created, '400': { description: 'Bad request' } },
            },
        },
        '/api/orders/{id}': {
            get: {
                tags: ['App — Orders'],
                summary: 'Get order by id (admin)',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: { ...okOne, ...err404 },
            },
            put: {
                tags: ['App — Orders'],
                summary: 'Update order (admin)',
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
                            schema: { $ref: '#/components/schemas/OrderInput' },
                        },
                    },
                },
                responses: { ...okOne, ...err404 },
            },
            delete: {
                tags: ['App — Orders'],
                summary: 'Delete order (admin)',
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

        '/api/notifications': {
            get: {
                tags: ['App — Notifications'],
                summary: 'List notifications (admin)',
                parameters: [
                    {
                        name: 'userId',
                        in: 'query',
                        schema: { type: 'string' },
                    },
                    {
                        name: 'isRead',
                        in: 'query',
                        schema: { type: 'boolean' },
                    },
                    {
                        name: 'type',
                        in: 'query',
                        schema: {
                            type: 'string',
                            enum: ['info', 'promo', 'alert', 'transaction'],
                        },
                    },
                ],
                responses: { ...okList },
            },
            post: {
                tags: ['App — Notifications'],
                summary: 'Create notification (admin)',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/NotificationInput',
                            },
                        },
                    },
                },
                responses: { ...created, '400': { description: 'Bad request' } },
            },
        },
        '/api/notifications/broadcast': {
            post: {
                tags: ['App — Notifications'],
                summary: 'Broadcast notification (saved to DB, admin)',
                requestBody: {
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    title: { type: 'string' },
                                    message: { type: 'string' },
                                    target: { type: 'string', description: 'e.g. all' },
                                },
                            },
                        },
                    },
                },
                responses: { ...okOne },
            },
        },
        '/api/notifications/{id}/read': {
            patch: {
                tags: ['App — Notifications'],
                summary: 'Mark notification as read (admin)',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: { ...okOne, ...err404 },
            },
        },
        '/api/notifications/{id}': {
            get: {
                tags: ['App — Notifications'],
                summary: 'Get notification by id (admin)',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: { ...okOne, ...err404 },
            },
            delete: {
                tags: ['App — Notifications'],
                summary: 'Delete notification (admin)',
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
    },
    components: {
        schemas: {
            NewsInput: {
                type: 'object',
                required: ['title'],
                properties: {
                    title: { type: 'string' },
                    slug: { type: 'string' },
                    content: { type: 'string' },
                    imageUrl: { type: 'string' },
                    isPublished: { type: 'boolean' },
                    publishedAt: { type: 'string', format: 'date-time' },
                    sortOrder: { type: 'integer' },
                },
            },
            OrderInput: {
                type: 'object',
                required: ['orderType'],
                properties: {
                    orderType: {
                        type: 'string',
                        enum: [
                            'buy',
                            'sell',
                            'redeem',
                            'transfer',
                            'fd',
                            'withdraw',
                            'other',
                        ],
                    },
                    merchantTransactionId: { type: 'string' },
                    augmontUniqueId: { type: 'string' },
                    userId: { type: 'string', description: '`users` collection _id' },
                    status: {
                        type: 'string',
                        enum: [
                            'pending',
                            'completed',
                            'failed',
                            'cancelled',
                        ],
                    },
                    metalType: { type: 'string', enum: ['gold', 'silver'] },
                    amount: { type: 'number' },
                    quantity: { type: 'number' },
                    lockPrice: { type: 'number' },
                    blockId: { type: 'string' },
                    metadata: { type: 'object', additionalProperties: true },
                },
            },
            NotificationInput: {
                type: 'object',
                required: ['title', 'message'],
                properties: {
                    userId: {
                        type: 'string',
                        nullable: true,
                        description:
                            'Null/omit for broadcast-style rows; set for user-specific notification.',
                    },
                    title: { type: 'string' },
                    message: { type: 'string' },
                    type: {
                        type: 'string',
                        enum: ['info', 'promo', 'alert', 'transaction'],
                    },
                    isRead: { type: 'boolean' },
                    readAt: { type: 'string', format: 'date-time' },
                    metadata: { type: 'object', additionalProperties: true },
                },
            },
        },
    },
};
