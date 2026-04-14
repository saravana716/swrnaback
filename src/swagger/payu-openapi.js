/**
 * OpenAPI 3 — PayU helper endpoints (test/sandbox hash & hosted payment form fields).
 */

module.exports = {
    openapi: '3.0.3',
    info: {
        title: 'Swarna-Sakhi — PayU API',
        version: '1.0.0',
        description: [
            '**Base path:** `/api/payu`',
            '',
            'Uses `PAYU_KEY` and `PAYU_SALT` from environment (defaults are test credentials in code).',
            '',
            '- **generate-hash** — SHA512 hash for PayU request sequence (server-side).',
            '- **sandbox-payload** — Full form `action` URL + `fields` to POST to PayU test gateway.',
            '- **create-transaction** — Generates a `txnid`, then returns same payload shape as sandbox-payload.',
            '- **payment-success** — Handles PayU success response (verifies hash).',
            '- **payment-failure** — Handles PayU failure response (verifies hash).',
            '',
            'Client typically POSTs JSON with `Content-Type: application/json`.',
        ].join('\n'),
    },
    servers: [
        { url: 'http://localhost:5001', description: 'Local' },
        {
            url: 'https://YOUR-DOMAIN.com',
            description: 'Production (replace host)',
        },
    ],
    tags: [{ name: 'PayU', description: 'Hash generation & hosted checkout helpers' }],
    paths: {
        '/api/payu/generate-hash': {
            post: {
                tags: ['PayU'],
                summary: 'Generate PayU SHA512 hash',
                description:
                    'Required for manual PayU integration. Hash string: `key|txnid|amount|productinfo|firstname|email|udf1|...|udf5|||||||salt`.',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: [
                                    'txnid',
                                    'amount',
                                    'productinfo',
                                    'firstname',
                                    'email',
                                ],
                                properties: {
                                    txnid: {
                                        type: 'string',
                                        description: 'Unique transaction id',
                                    },
                                    amount: {
                                        oneOf: [
                                            { type: 'number' },
                                            { type: 'string' },
                                        ],
                                        description: 'Amount (normalized to 2 decimals)',
                                    },
                                    productinfo: { type: 'string' },
                                    firstname: { type: 'string' },
                                    email: {
                                        type: 'string',
                                        format: 'email',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Hash generated',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        success: { type: 'boolean', example: true },
                                        key: {
                                            type: 'string',
                                            description: 'Merchant key',
                                        },
                                        hash: {
                                            type: 'string',
                                            description: 'SHA512 hex',
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '400': { description: 'Missing required fields' },
                    '500': { description: 'Server error' },
                },
            },
        },
        '/api/payu/sandbox-payload': {
            post: {
                tags: ['PayU'],
                summary: 'Build test PayU hosted form payload',
                description:
                    'Returns `action` (test gateway URL) and `fields` to submit as `application/x-www-form-urlencoded` or HTML form POST to PayU.',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: [
                                    'txnid',
                                    'amount',
                                    'productinfo',
                                    'firstname',
                                    'email',
                                ],
                                properties: {
                                    txnid: { type: 'string' },
                                    amount: {
                                        oneOf: [
                                            { type: 'number' },
                                            { type: 'string' },
                                        ],
                                    },
                                    productinfo: { type: 'string' },
                                    firstname: { type: 'string' },
                                    email: { type: 'string', format: 'email' },
                                    phone: {
                                        type: 'string',
                                        default: '9999999999',
                                    },
                                    surl: {
                                        type: 'string',
                                        format: 'uri',
                                        description: 'Success redirect URL',
                                    },
                                    furl: {
                                        type: 'string',
                                        format: 'uri',
                                        description: 'Failure redirect URL',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Payload for PayU form POST',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        success: { type: 'boolean' },
                                        action: {
                                            type: 'string',
                                            example:
                                                'https://test.payu.in/_payment',
                                        },
                                        fields: {
                                            type: 'object',
                                            additionalProperties: true,
                                            description:
                                                'All fields to post to PayU including hash',
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '400': { description: 'Missing required fields' },
                    '500': { description: 'Server error' },
                },
            },
        },
        '/api/payu/create-transaction': {
            post: {
                tags: ['PayU'],
                summary: 'Create txn id + sandbox payload',
                description:
                    'Generates a new `txnid` (TXN{timestamp}{random}) and returns the same structure as **sandbox-payload** plus `transaction` summary.',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: [
                                    'amount',
                                    'productinfo',
                                    'firstname',
                                    'email',
                                ],
                                properties: {
                                    amount: {
                                        oneOf: [
                                            { type: 'number' },
                                            { type: 'string' },
                                        ],
                                    },
                                    productinfo: { type: 'string' },
                                    firstname: { type: 'string' },
                                    email: { type: 'string', format: 'email' },
                                    phone: { type: 'string' },
                                    surl: { type: 'string', format: 'uri' },
                                    furl: { type: 'string', format: 'uri' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '201': {
                        description: 'Transaction created + PayU form fields',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        success: { type: 'boolean' },
                                        message: { type: 'string' },
                                        transaction: {
                                            type: 'object',
                                            properties: {
                                                txnid: { type: 'string' },
                                                amount: { type: 'string' },
                                                productinfo: { type: 'string' },
                                                firstname: { type: 'string' },
                                                email: { type: 'string' },
                                            },
                                        },
                                        action: { type: 'string' },
                                        fields: {
                                            type: 'object',
                                            additionalProperties: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '400': { description: 'Missing required fields' },
                    '500': { description: 'Server error' },
                },
            },
        },
        '/api/payu/payment-success': {
            post: {
                tags: ['PayU'],
                summary: 'Handle PayU payment success response',
                description: 'PayU posts success response here. Verifies hash and processes successful payment.',
                requestBody: {
                    required: true,
                    content: {
                        'application/x-www-form-urlencoded': {
                            schema: {
                                type: 'object',
                                required: ['key', 'txnid', 'amount', 'productinfo', 'firstname', 'email', 'status', 'hash'],
                                properties: {
                                    key: { type: 'string' },
                                    txnid: { type: 'string' },
                                    amount: { type: 'string' },
                                    productinfo: { type: 'string' },
                                    firstname: { type: 'string' },
                                    email: { type: 'string', format: 'email' },
                                    phone: { type: 'string' },
                                    status: { type: 'string' },
                                    hash: { type: 'string' },
                                    additional_charges: { type: 'string' },
                                    udf1: { type: 'string' },
                                    udf2: { type: 'string' },
                                    udf3: { type: 'string' },
                                    udf4: { type: 'string' },
                                    udf5: { type: 'string' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Payment processed successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        success: { type: 'boolean' },
                                        message: { type: 'string' },
                                        transaction: {
                                            type: 'object',
                                            properties: {
                                                txnid: { type: 'string' },
                                                amount: { type: 'string' },
                                                status: { type: 'string' },
                                                productinfo: { type: 'string' },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '400': { description: 'Hash verification failed or invalid status' },
                    '500': { description: 'Server error' },
                },
            },
        },
        '/api/payu/payment-failure': {
            post: {
                tags: ['PayU'],
                summary: 'Handle PayU payment failure response',
                description: 'PayU posts failure response here. Verifies hash and processes failed payment.',
                requestBody: {
                    required: true,
                    content: {
                        'application/x-www-form-urlencoded': {
                            schema: {
                                type: 'object',
                                required: ['key', 'txnid', 'amount', 'productinfo', 'firstname', 'email', 'status', 'hash'],
                                properties: {
                                    key: { type: 'string' },
                                    txnid: { type: 'string' },
                                    amount: { type: 'string' },
                                    productinfo: { type: 'string' },
                                    firstname: { type: 'string' },
                                    email: { type: 'string', format: 'email' },
                                    phone: { type: 'string' },
                                    status: { type: 'string' },
                                    hash: { type: 'string' },
                                    additional_charges: { type: 'string' },
                                    udf1: { type: 'string' },
                                    udf2: { type: 'string' },
                                    udf3: { type: 'string' },
                                    udf4: { type: 'string' },
                                    udf5: { type: 'string' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Payment failure processed',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        success: { type: 'boolean' },
                                        message: { type: 'string' },
                                        transaction: {
                                            type: 'object',
                                            properties: {
                                                txnid: { type: 'string' },
                                                amount: { type: 'string' },
                                                status: { type: 'string' },
                                                productinfo: { type: 'string' },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '400': { description: 'Hash verification failed' },
                    '500': { description: 'Server error' },
                },
            },
        },
    },
};
