/**
 * OpenAPI 3 spec for /api/augmont routes (Swagger UI).
 * Server injects Augmont Bearer token; clients do not send Augmont Authorization.
 */

const jsonBody = {
    content: {
        'application/json': {
            schema: { $ref: '#/components/schemas/GenericObject' },
        },
    },
};

const formBody = {
    content: {
        'multipart/form-data': {
            schema: { $ref: '#/components/schemas/GenericObject' },
        },
        'application/json': {
            schema: { $ref: '#/components/schemas/GenericObject' },
        },
    },
};

const urlEncodedBody = {
    content: {
        'application/x-www-form-urlencoded': {
            schema: { $ref: '#/components/schemas/GenericObject' },
        },
    },
};

const getOk = {
    '200': {
        description: 'Augmont response (forwarded JSON)',
        content: {
            'application/json': {
                schema: { $ref: '#/components/schemas/GenericObject' },
            },
        },
    },
};

const postOk = {
    '200': { description: 'Success' },
    '201': { description: 'Created' },
    '422': { description: 'Validation error' },
};

/** Example bodies for POST /api/augmont/v1/buy (Swagger “Examples” dropdown) */
const buyRequestExamples = {
    buyWithAmount: {
        summary: 'Buy with amount (get blockId from GET /v1/sip/rates)',
        value: {
            lockPrice: '6850.50',
            metalType: 'gold',
            amount: '5000',
            merchantTransactionId: 'MTXN-20250327-001',
            uniqueId: 'USR10001',
            blockId: 'paste-block-id-from-sip-rates-response',
            modeOfPayment: 'NEFT',
        },
    },
    buyWithQuantity: {
        summary: 'Buy with quantity instead of amount',
        value: {
            lockPrice: '6850.50',
            metalType: 'silver',
            quantity: '2',
            merchantTransactionId: 'MTXN-20250327-002',
            uniqueId: 'USR10001',
            blockId: 'paste-block-id-from-sip-rates-response',
        },
    },
};

const buyResponses = {
    '200': {
        description: 'Success (Augmont JSON forwarded)',
        content: {
            'application/json': {
                schema: { $ref: '#/components/schemas/GenericObject' },
            },
        },
    },
    '201': {
        description: 'Created (Augmont JSON forwarded)',
        content: {
            'application/json': {
                schema: { $ref: '#/components/schemas/GenericObject' },
            },
        },
    },
    '422': {
        description:
            'Augmont validation — missing required buy fields or invalid values (same shape as direct Augmont API).',
        content: {
            'application/json': {
                schema: { $ref: '#/components/schemas/AugmontValidationError' },
                example: {
                    statusCode: 422,
                    message: 'The given data is invalid.',
                    errors: {
                        lockPrice: [
                            {
                                code: '4313',
                                message: 'The lock price field is required.',
                            },
                        ],
                        metalType: [
                            {
                                code: '4317',
                                message: 'The metal type field is required.',
                            },
                        ],
                        quantity: [
                            {
                                code: '4319',
                                message:
                                    'The quantity field is required when amount is not present.',
                            },
                        ],
                        amount: [
                            {
                                code: '4324',
                                message:
                                    'The amount field is required when quantity is not present.',
                            },
                        ],
                        merchantTransactionId: [
                            {
                                code: '4326',
                                message:
                                    'The merchant transaction id field is required.',
                            },
                        ],
                        uniqueId: [
                            {
                                code: '4295',
                                message: 'The unique id field is required.',
                            },
                        ],
                        blockId: [
                            {
                                code: '4328',
                                message: 'The block id field is required.',
                            },
                        ],
                    },
                },
            },
        },
    },
};

const P = (summary, tag, extra = {}) => ({
    tags: [tag],
    summary,
    description:
        extra.description ||
        'No Augmont Bearer token in your request — backend adds it. See Augmont merchant docs for field rules.',
    ...extra,
});

module.exports = {
    openapi: '3.0.3',
    info: {
        title: 'Swarna-Sakhi — Augmont proxy API',
        version: '1.0.0',
        description: [
            '**Base path:** `/api/augmont`',
            '',
            '- **Login** (`/token`, `/v1/auth/login`): send `email` + `password` only.',
            '- **All `/v1/*` merchant calls:** do **not** send `Authorization: Bearer` for Augmont; this server logs in and caches the JWT.',
            '- **Webhook:** Augmont POSTs to `/webhooks/inbound` (optional shared secret via `AUGMONT_WEBHOOK_INBOUND_TOKEN`).',
            '- **Env:** `AUGMONT_API_BASE_URL`, `AUGMONT_EMAIL`, `AUGMONT_PASSWORD`, `BACKEND_PORT`, optional `PUBLIC_API_BASE_URL` (Swagger server list).',
            '',
            '**Swagger:** Open `/api-docs` on your deployed host — Try it out uses that host (not localhost). Set `PUBLIC_API_BASE_URL` if you want a fixed production URL in the server dropdown.',
            '',
            '- **POST /v1/buy:** Augmont requires `lockPrice`, `metalType`, `merchantTransactionId`, `uniqueId`, `blockId`, and **either** `quantity` or `amount`. Use **Examples** in Swagger for sample JSON; get `blockId` from **GET /v1/sip/rates**.',
            '',
            'Undocumented Augmont paths may still work via server catch-all routes.',
        ].join('\n'),
    },
    servers: [
        {
            url: 'http://localhost:5001',
            description:
                'Static default in this file only; `/api-docs` replaces servers from the request host or `PUBLIC_API_BASE_URL`',
        },
    ],
    tags: [
        { name: 'Auth', description: 'Merchant login (no Bearer)' },
        { name: 'Webhooks', description: 'Inbound from Augmont' },
        { name: 'Master', description: 'States, cities, banks' },
        { name: 'Products & rates', description: 'Products, live rates, history, SIP' },
        { name: 'Users', description: 'Accounts, KYC, passbook' },
        { name: 'Banks & address', description: 'User bank & address' },
        {
            name: 'Buy & sell',
            description:
                'Buy/sell and lists. **Buy** needs `lockPrice`, `metalType`, `merchantTransactionId`, `uniqueId`, `blockId`, and `quantity` **or** `amount` — see `BuyRequest` schema and examples on POST `/v1/buy`.',
        },
        { name: 'Order & transfer', description: 'Redeem order, transfer' },
        { name: 'Withdraw & invoice', description: 'Withdraw status, invoices' },
        { name: 'Gold FD', description: 'FD schemes and orders' },
    ],
    paths: {
        '/api/augmont/token': {
            get: {
                ...P('Get token (uses server default credentials)', 'Auth'),
                responses: getOk,
            },
            post: {
                ...P('Get token (override credentials)', 'Auth'),
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/LoginCredentials',
                            },
                        },
                    },
                },
                responses: getOk,
            },
        },
        '/api/augmont/v1/auth/login': {
            post: {
                ...P('Augmont merchant login (same as Postman merchant/v1/auth/login)', 'Auth'),
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/LoginCredentials',
                            },
                        },
                        'application/x-www-form-urlencoded': {
                            schema: {
                                $ref: '#/components/schemas/LoginCredentials',
                            },
                        },
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                required: ['email', 'password'],
                                properties: {
                                    email: { type: 'string', format: 'email' },
                                    password: { type: 'string' },
                                },
                            },
                        },
                    },
                },
                responses: getOk,
            },
        },
        '/api/augmont/webhooks/inbound': {
            post: {
                ...P('Augmont webhook receiver', 'Webhooks', {
                    description:
                        'Optional: `Authorization: Bearer <AUGMONT_WEBHOOK_INBOUND_TOKEN>` or header `x-webhook-token`. Respond 200 with `{"response":"Success"}`.',
                }),
                requestBody: {
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/GenericObject' },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Must return Success for Augmont retries',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        response: {
                                            type: 'string',
                                            example: 'Success',
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '401': { description: 'Invalid webhook token' },
                },
            },
        },

        '/api/augmont/v1/master/cities': {
            get: {
                ...P('Cities by state', 'Master'),
                parameters: [
                    {
                        name: 'stateId',
                        in: 'query',
                        schema: { type: 'string' },
                    },
                    { name: 'count', in: 'query', schema: { type: 'integer' } },
                    { name: 'page', in: 'query', schema: { type: 'integer' } },
                    { name: 'name', in: 'query', schema: { type: 'string' } },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/master/states': {
            get: {
                ...P('States list', 'Master'),
                parameters: [
                    { name: 'count', in: 'query', schema: { type: 'integer' } },
                    { name: 'page', in: 'query', schema: { type: 'integer' } },
                    { name: 'id', in: 'query', schema: { type: 'string' } },
                    { name: 'name', in: 'query', schema: { type: 'string' } },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/master/banks': {
            get: {
                ...P('Bank master list', 'Master'),
                responses: getOk,
            },
        },

        '/api/augmont/v1/products': {
            get: {
                ...P('Product list', 'Products & rates'),
                parameters: [
                    { name: 'page', in: 'query', schema: { type: 'integer' } },
                    { name: 'count', in: 'query', schema: { type: 'integer' } },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/products/{sku}': {
            get: {
                ...P('Product by SKU', 'Products & rates'),
                parameters: [
                    {
                        name: 'sku',
                        in: 'path',
                        required: true,
                        schema: { type: 'string', example: 'AU999GC10R' },
                    },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/rates': {
            get: {
                ...P('Live gold/silver rates (rate limit: 10/min)', 'Products & rates'),
                responses: getOk,
            },
        },
        '/api/augmont/v1/rolling-data': {
            get: {
                ...P('Historical rolling data', 'Products & rates'),
                parameters: [
                    {
                        name: 'fromDate',
                        in: 'query',
                        required: true,
                        schema: { type: 'string', format: 'date' },
                    },
                    {
                        name: 'toDate',
                        in: 'query',
                        required: true,
                        schema: { type: 'string', format: 'date' },
                    },
                    {
                        name: 'metalType',
                        in: 'query',
                        schema: { type: 'string', enum: ['gold', 'silver'] },
                    },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/sip/rates': {
            get: {
                ...P('SIP rates + blockId', 'Products & rates'),
                responses: getOk,
            },
        },

        '/api/augmont/v1/users': {
            post: {
                ...P('Create user account', 'Users'),
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/UserCreateRequest' },
                        },
                        'application/x-www-form-urlencoded': {
                            schema: { $ref: '#/components/schemas/UserCreateRequest' },
                        },
                        'multipart/form-data': {
                            schema: { $ref: '#/components/schemas/UserCreateRequest' },
                        },
                    },
                },
                responses: postOk,
            },
        },
        '/api/augmont/v1/users/{uniqueId}': {
            get: {
                ...P('User profile', 'Users'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
            put: {
                ...P('Update user profile', 'Users'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/UserUpdateRequest' },
                        },
                        'application/x-www-form-urlencoded': {
                            schema: { $ref: '#/components/schemas/UserUpdateRequest' },
                        },
                    },
                },
                responses: postOk,
            },
        },
        '/api/augmont/v1/users/{uniqueId}/kyc': {
            get: {
                ...P('KYC status', 'Users'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
            post: {
                ...P('Submit / update KYC (multipart files allowed)', 'Users'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                required: [
                                    'panNumber',
                                    'dateOfBirth',
                                    'nameAsPerPan',
                                ],
                                properties: {
                                    panNumber: { type: 'string' },
                                    dateOfBirth: {
                                        type: 'string',
                                        format: 'date',
                                    },
                                    nameAsPerPan: { type: 'string' },
                                    status: {
                                        type: 'string',
                                        enum: ['pending', 'approved'],
                                    },
                                    panAttachment: { type: 'string', format: 'binary' },
                                    aadharAttachment: {
                                        type: 'string',
                                        format: 'binary',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: postOk,
            },
        },
        '/api/augmont/v1/users/{uniqueId}/passbook': {
            get: {
                ...P('User gold/silver passbook', 'Users'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
        },

        '/api/augmont/v1/users/{uniqueId}/banks': {
            get: {
                ...P('List user banks', 'Banks & address'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
            post: {
                ...P('Add bank', 'Banks & address'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/x-www-form-urlencoded': {
                            schema: { $ref: '#/components/schemas/UserBankRequest' },
                        },
                        'application/json': {
                            schema: { $ref: '#/components/schemas/UserBankRequest' },
                        },
                    },
                },
                responses: postOk,
            },
        },
        '/api/augmont/v1/users/{uniqueId}/banks/{userBankId}': {
            post: {
                ...P('Update bank (often _method=PUT)', 'Banks & address'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                    {
                        name: 'userBankId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/x-www-form-urlencoded': {
                            schema: { $ref: '#/components/schemas/UserBankRequest' },
                        },
                        'application/json': {
                            schema: { $ref: '#/components/schemas/UserBankRequest' },
                        },
                    },
                },
                responses: postOk,
            },
            delete: {
                ...P('Delete bank', 'Banks & address'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                    {
                        name: 'userBankId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: { '200': { description: 'Deleted' } },
            },
        },

        '/api/augmont/v1/users/{uniqueId}/address': {
            get: {
                ...P('List addresses', 'Banks & address'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
            post: {
                ...P('Create address', 'Banks & address'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/x-www-form-urlencoded': {
                            schema: { $ref: '#/components/schemas/UserAddressRequest' },
                        },
                        'application/json': {
                            schema: { $ref: '#/components/schemas/UserAddressRequest' },
                        },
                    },
                },
                responses: postOk,
            },
        },
        '/api/augmont/v1/users/{uniqueId}/address/{userAddressId}': {
            delete: {
                ...P('Delete address', 'Banks & address'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                    {
                        name: 'userAddressId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: { '200': { description: 'Deleted' } },
            },
        },

        '/api/augmont/v1/buy': {
            post: {
                ...P('Buy gold/silver', 'Buy & sell', {
                    description:
                        'Proxies Augmont `POST .../merchant/v1/buy`. **Required:** `lockPrice`, `metalType`, `merchantTransactionId`, `uniqueId`, `blockId`, and **either** `quantity` **or** `amount`. Optional SIP/UTM fields are listed in the schema. Use **form-data** (Postman), **urlencoded**, or **JSON** — this server forwards by `Content-Type`.',
                }),
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: { $ref: '#/components/schemas/BuyRequest' },
                            examples: buyRequestExamples,
                        },
                        'application/x-www-form-urlencoded': {
                            schema: { $ref: '#/components/schemas/BuyRequest' },
                            examples: buyRequestExamples,
                        },
                        'application/json': {
                            schema: { $ref: '#/components/schemas/BuyRequest' },
                            examples: buyRequestExamples,
                        },
                    },
                },
                responses: buyResponses,
            },
        },
        '/api/augmont/v1/buy/{merchantTxnId}/{uniqueId}': {
            get: {
                ...P('Buy transaction info', 'Buy & sell'),
                parameters: [
                    {
                        name: 'merchantTxnId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/{uniqueId}/buy': {
            get: {
                ...P('Merchant buy list for user', 'Buy & sell'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                    {
                        name: 'page',
                        in: 'query',
                        schema: { type: 'integer' },
                    },
                    {
                        name: 'count',
                        in: 'query',
                        schema: { type: 'integer' },
                    },
                    {
                        name: 'fromDate',
                        in: 'query',
                        schema: { type: 'string', format: 'date' },
                    },
                    {
                        name: 'toDate',
                        in: 'query',
                        schema: { type: 'string', format: 'date' },
                    },
                ],
                responses: getOk,
            },
        },

        '/api/augmont/v1/sell': {
            post: {
                ...P('Sell gold/silver', 'Buy & sell', {
                    description:
                        'Proxies Augmont `POST .../merchant/v1/sell` (Postman: **sell-gold-silver**). Use **form-data** as in Postman, or **application/x-www-form-urlencoded** / **application/json** with nested `userBank` (this server forwards by `Content-Type`). Either provide `userBank.userBankId` **or** bank name + account details — see field descriptions.',
                }),
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: { $ref: '#/components/schemas/SellRequest' },
                        },
                        'application/x-www-form-urlencoded': {
                            schema: { $ref: '#/components/schemas/SellRequest' },
                        },
                        'application/json': {
                            schema: { $ref: '#/components/schemas/SellRequest' },
                        },
                    },
                },
                responses: postOk,
            },
        },
        '/api/augmont/v1/sell/{merchantTxnId}/{uniqueId}': {
            get: {
                ...P('Sell transaction info', 'Buy & sell'),
                parameters: [
                    {
                        name: 'merchantTxnId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/{uniqueId}/sell': {
            get: {
                ...P('Merchant sell list for user', 'Buy & sell'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                    {
                        name: 'page',
                        in: 'query',
                        schema: { type: 'integer' },
                    },
                    {
                        name: 'count',
                        in: 'query',
                        schema: { type: 'integer' },
                    },
                    {
                        name: 'fromDate',
                        in: 'query',
                        schema: { type: 'string' },
                    },
                    {
                        name: 'toDate',
                        in: 'query',
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
        },

        '/api/augmont/v1/order': {
            post: {
                ...P('Create redeem / physical order', 'Order & transfer'),
                requestBody: formBody,
                responses: postOk,
            },
        },
        '/api/augmont/v1/order/{merchantTxnId}/{uniqueId}': {
            get: {
                ...P('Order info', 'Order & transfer'),
                parameters: [
                    {
                        name: 'merchantTxnId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/{uniqueId}/order': {
            get: {
                ...P('Order list for user', 'Order & transfer'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                    {
                        name: 'page',
                        in: 'query',
                        schema: { type: 'integer' },
                    },
                    {
                        name: 'count',
                        in: 'query',
                        schema: { type: 'integer' },
                    },
                    {
                        name: 'fromDate',
                        in: 'query',
                        schema: { type: 'string' },
                    },
                    {
                        name: 'toDate',
                        in: 'query',
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
        },

        '/api/augmont/v1/transfer': {
            get: {
                ...P('Global transfer listing', 'Order & transfer'),
                responses: getOk,
            },
            post: {
                ...P('Transfer metal between users', 'Order & transfer'),
                requestBody: formBody,
                responses: postOk,
            },
        },
        '/api/augmont/v1/transfer/transferunits': {
            post: {
                ...P('Transfer (legacy path, same as /transfer)', 'Order & transfer'),
                requestBody: formBody,
                responses: postOk,
            },
        },
        '/api/augmont/v1/transfer/{merchantTxnId}/{uniqueId}': {
            get: {
                ...P('Transfer transaction info', 'Order & transfer'),
                parameters: [
                    {
                        name: 'merchantTxnId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/{uniqueId}/transfer': {
            get: {
                ...P('Transfer list for user', 'Order & transfer'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                    {
                        name: 'page',
                        in: 'query',
                        schema: { type: 'integer' },
                    },
                    {
                        name: 'count',
                        in: 'query',
                        schema: { type: 'integer' },
                    },
                ],
                responses: getOk,
            },
        },

        '/api/augmont/v1/withdraw/{sellTxnId}/{uniqueId}': {
            get: {
                ...P('Withdraw status', 'Withdraw & invoice'),
                parameters: [
                    {
                        name: 'sellTxnId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
            put: {
                ...P('Update withdraw bank details', 'Withdraw & invoice'),
                parameters: [
                    {
                        name: 'sellTxnId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                requestBody: urlEncodedBody,
                responses: postOk,
            },
        },

        '/api/augmont/v1/invoice/{transactionId}': {
            get: {
                ...P('Buy invoice', 'Withdraw & invoice'),
                parameters: [
                    {
                        name: 'transactionId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/invoice/sell/{transactionId}': {
            get: {
                ...P('Sell invoice', 'Withdraw & invoice'),
                parameters: [
                    {
                        name: 'transactionId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/invoice/order/{orderId}': {
            get: {
                ...P('Redeem / order invoice', 'Withdraw & invoice'),
                parameters: [
                    {
                        name: 'orderId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string', example: 'OD77201599629573231' },
                    },
                ],
                responses: getOk,
            },
        },

        '/api/augmont/v1/fd/schemes': {
            get: {
                ...P('FD scheme list', 'Gold FD'),
                parameters: [
                    {
                        name: 'status',
                        in: 'query',
                        schema: { type: 'string' },
                    },
                    { name: 'id', in: 'query', schema: { type: 'string' } },
                    {
                        name: 'fromDate',
                        in: 'query',
                        schema: { type: 'string', format: 'date' },
                    },
                    {
                        name: 'toDate',
                        in: 'query',
                        schema: { type: 'string', format: 'date' },
                    },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/fd/terms/{schemeId}/{uniqueId}': {
            get: {
                ...P('FD terms HTML/text', 'Gold FD'),
                parameters: [
                    {
                        name: 'schemeId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/fd/pre-order': {
            post: {
                ...P('FD pre-order calculation', 'Gold FD'),
                requestBody: formBody,
                responses: postOk,
            },
        },
        '/api/augmont/v1/fd/create': {
            post: {
                ...P('Create FD order', 'Gold FD'),
                requestBody: formBody,
                responses: postOk,
            },
        },
        '/api/augmont/v1/fd/{merchantTransactionId}/detail': {
            get: {
                ...P('FD order detail (merchant txn id)', 'Gold FD'),
                parameters: [
                    {
                        name: 'merchantTransactionId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/fd/{transactionId}/transactions': {
            get: {
                ...P('FD interest transactions', 'Gold FD'),
                parameters: [
                    {
                        name: 'transactionId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/fd/{transactionId}/pre-close': {
            put: {
                ...P('FD pre-close calculation', 'Gold FD'),
                parameters: [
                    {
                        name: 'transactionId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: postOk,
            },
        },
        '/api/augmont/v1/fd/{transactionId}/close': {
            put: {
                ...P('FD pre-close / close order', 'Gold FD'),
                parameters: [
                    {
                        name: 'transactionId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: postOk,
            },
        },
        '/api/augmont/v1/fd/{uniqueId}/order': {
            get: {
                ...P('FD orders for customer', 'Gold FD'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                    {
                        name: 'status',
                        in: 'query',
                        schema: { type: 'string' },
                    },
                    {
                        name: 'page',
                        in: 'query',
                        schema: { type: 'integer' },
                    },
                    {
                        name: 'count',
                        in: 'query',
                        schema: { type: 'integer' },
                    },
                ],
                responses: getOk,
            },
        },
        '/api/augmont/v1/fd/{uniqueId}/passbook': {
            get: {
                ...P('FD passbook summary', 'Gold FD'),
                parameters: [
                    {
                        name: 'uniqueId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: getOk,
            },
        },
    },
    components: {
        schemas: {
            AugmontValidationError: {
                type: 'object',
                description:
                    'Typical Augmont 422 body when required fields are missing (field names depend on endpoint).',
                properties: {
                    statusCode: { type: 'integer', example: 422 },
                    message: {
                        type: 'string',
                        example: 'The given data is invalid.',
                    },
                    errors: {
                        type: 'object',
                        additionalProperties: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    code: { type: 'string' },
                                    message: { type: 'string' },
                                },
                            },
                        },
                    },
                },
            },
            LoginCredentials: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                    email: {
                        type: 'string',
                        format: 'email',
                        example: 'merchant@example.com',
                    },
                    password: { type: 'string', format: 'password' },
                },
            },
            GenericObject: {
                type: 'object',
                additionalProperties: true,
                description:
                    'Use Augmont merchant API field names (see official PDF/Postman). This server forwards JSON as-is.',
            },
            UserCreateRequest: {
                type: 'object',
                required: ['userName', 'mobileNumber', 'emailId', 'uniqueId'],
                properties: {
                    userName: { type: 'string', example: 'Dinesh Kumar' },
                    mobileNumber: { type: 'string', example: '9876543210' },
                    emailId: { type: 'string', format: 'email' },
                    uniqueId: { type: 'string', example: 'USR10001' },
                    userState: { type: 'string', example: 'Tamil Nadu' },
                    userPincode: { type: 'string', example: '600001' },
                    dateOfBirth: { type: 'string', format: 'date' },
                    nomineeName: { type: 'string' },
                    nomineeRelation: { type: 'string' },
                },
                description:
                    'Augmont validates this strictly. Send exact field names like userName and uniqueId.',
            },
            UserUpdateRequest: {
                type: 'object',
                additionalProperties: true,
                properties: {
                    userName: { type: 'string' },
                    emailId: { type: 'string', format: 'email' },
                    mobileNumber: { type: 'string' },
                    userState: { type: 'string' },
                    userPincode: { type: 'string' },
                },
            },
            UserBankRequest: {
                type: 'object',
                additionalProperties: true,
                properties: {
                    accountNumber: { type: 'string' },
                    ifscCode: { type: 'string' },
                    accountHolderName: { type: 'string' },
                    bankName: { type: 'string' },
                },
            },
            UserAddressRequest: {
                type: 'object',
                additionalProperties: true,
                properties: {
                    address1: { type: 'string' },
                    address2: { type: 'string' },
                    city: { type: 'string' },
                    state: { type: 'string' },
                    pincode: { type: 'string' },
                    country: { type: 'string' },
                },
            },
            BuyRequest: {
                type: 'object',
                additionalProperties: true,
                description:
                    'Augmont buy validation (422 if missing): `lockPrice`, `metalType`, `merchantTransactionId`, `uniqueId`, `blockId` are required; send **either** `quantity` **or** `amount` (Augmont requires one when the other is absent). `blockId` comes from `/v1/sip/rates` or live-rate flow in Postman.',
                required: [
                    'lockPrice',
                    'metalType',
                    'merchantTransactionId',
                    'uniqueId',
                    'blockId',
                ],
                properties: {
                    lockPrice: {
                        type: 'string',
                        example: '6850.50',
                        description:
                            'Required. Locked price per Augmont (string or number as sent in Postman).',
                    },
                    metalType: {
                        type: 'string',
                        enum: ['gold', 'silver'],
                        example: 'gold',
                        description: 'Required. `gold` or `silver`.',
                    },
                    quantity: {
                        type: 'string',
                        example: '2',
                        description:
                            'Required when `amount` is not sent. Weight/quantity per Augmont rules.',
                    },
                    amount: {
                        type: 'string',
                        example: '5000',
                        description:
                            'Required when `quantity` is not sent. Purchase amount (INR).',
                    },
                    merchantTransactionId: {
                        type: 'string',
                        example: 'MTXN-20250327-001',
                        description:
                            'Required. Unique id for this buy transaction (merchant-side).',
                    },
                    uniqueId: {
                        type: 'string',
                        example: 'USR10001',
                        description: 'Required. Augmont user unique id.',
                    },
                    blockId: {
                        type: 'string',
                        example: 'block-id-from-sip-rates',
                        description:
                            'Required. Rate block id — obtain from `GET /api/augmont/v1/sip/rates` or your Postman flow before buy.',
                    },
                    modeOfPayment: {
                        type: 'string',
                        maxLength: 20,
                        example: 'NEFT',
                        description: 'Optional. Mode of payment (max 20 characters).',
                    },
                    referenceType: {
                        type: 'string',
                        example: 'sip',
                        description:
                            'Optional; value `sip` when linking to a SIP reference.',
                    },
                    referenceId: {
                        type: 'string',
                        example: '123456abc',
                        description: 'Mandatory when `referenceType` is sent.',
                    },
                    utmSource: {
                        type: 'string',
                        example: 'FD',
                        description: 'Optional UTM tracking.',
                    },
                    utmMedium: {
                        type: 'string',
                        example: 'SA/BRANCH/MR',
                        description: 'Optional UTM medium.',
                    },
                    utmCampaign: {
                        type: 'string',
                        example: 'EM42342434',
                        description: 'Optional UTM campaign.',
                    },
                },
            },
            SellRequest: {
                type: 'object',
                additionalProperties: true,
                description:
                    'Augmont merchant sell body (Postman `{{url}}/merchant/v1/sell`, collection **sell-gold-silver**). In form-data use keys `userBank[userBankId]`, `userBank[accountName]`, etc.; in JSON use nested `userBank` below.',
                properties: {
                    amount: {
                        type: 'string',
                        example: '70',
                        description:
                            'Required when `quantity` is null. Numeric amount (typically up to 2 decimal places per Augmont rules).',
                    },
                    merchantTransactionId: {
                        type: 'string',
                        example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
                        description:
                            'Required. Must be unique per sell. Minimum length 2 (per Augmont).',
                    },
                    userBank: {
                        type: 'object',
                        description:
                            'Bank payout details. Provide **either** `userBankId` (saved bank) **or** account fields without `userBankId`.',
                        properties: {
                            userBankId: {
                                type: 'string',
                                example: 'qK58oRxW',
                                description:
                                    'Required when not sending account details below. Maps to form field `userBank[userBankId]`.',
                            },
                            accountName: {
                                type: 'string',
                                example: 'Account holder name',
                                description:
                                    'Required without `userBankId`. Minimum length 2. Maps to `userBank[accountName]`.',
                            },
                            accountNumber: {
                                type: 'string',
                                example: '662801255177',
                                description:
                                    'Required without `userBankId`. Minimum length 9. Maps to `userBank[accountNumber]`.',
                            },
                            ifscCode: {
                                type: 'string',
                                example: 'SBIN0BHAESE',
                                description:
                                    'Required without `userBankId`. IFSC per Augmont length rules. Maps to `userBank[ifscCode]`.',
                            },
                        },
                    },
                },
            },
        },
    },
};
