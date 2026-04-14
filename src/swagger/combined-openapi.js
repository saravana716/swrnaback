/**
 * Single OpenAPI document for Swagger UI.
 * Required because swagger-ui-express only handles one active spec when mounted twice.
 */

const augmont = require('./augmont-openapi');
const payu = require('./payu-openapi');
const appData = require('./app-data-openapi');
const coreApi = require('./core-api-openapi');

const mergeSchemas = () => {
    const a = augmont.components?.schemas || {};
    const p = payu.components?.schemas || {};
    const d = appData.components?.schemas || {};
    const c = coreApi.components?.schemas || {};
    return { ...a, ...p, ...d, ...c };
};

const mergeSecuritySchemes = () => ({
    ...(augmont.components?.securitySchemes || {}),
    ...(payu.components?.securitySchemes || {}),
    ...(appData.components?.securitySchemes || {}),
    ...(coreApi.components?.securitySchemes || {}),
});

/** One entry per tag name (avoids duplicate tag blocks in Swagger UI). */
const dedupeTags = (tagLists) => {
    const seen = new Set();
    const out = [];
    for (const list of tagLists) {
        for (const t of list || []) {
            const name = t?.name;
            if (!name || seen.has(name)) continue;
            seen.add(name);
            out.push(t);
        }
    }
    return out;
};

module.exports = {
    openapi: '3.0.3',
    info: {
        title: 'Swarna-Sakhi API',
        version: '1.0.0',
        description: [
            '**Augmont** — base path `/api/augmont`. Server adds Bearer token.',
            '',
            '**PayU** — base path `/api/payu`. Uses `PAYU_KEY` / `PAYU_SALT`.',
            '',
            '**App data (MongoDB)** — `/api/news`, `/api/orders`, `/api/notifications` — **open** (no JWT). **Users** (one `users` table): `/api/users` and other **App —** core routes are **open** except **`GET /api/auth/profile`** (Bearer JWT).',
            '',
            '**Core API** — `/api/auth/login` (public), `/api/auth/profile` (JWT), `/api/users`, `/api/gold-rate`, `/api/kyc`, `/api/transactions`, `/api/withdrawals`, `/api/wallet`.',
            '',
            '**Local DB APIs:** filter Swagger by **App —** (e.g. App — Users, App — News). Those paths are listed **before** Augmont in this spec.',
        ].join('\n'),
    },
    servers: augmont.servers,
    // App routes first in paths; tags deduped so each tag name appears once in the sidebar
    tags: dedupeTags([
        appData.tags,
        coreApi.tags,
        augmont.tags,
        payu.tags,
    ]),
    paths: {
        ...(appData.paths || {}),
        ...(coreApi.paths || {}),
        ...(augmont.paths || {}),
        ...(payu.paths || {}),
    },
    components: {
        schemas: mergeSchemas(),
        securitySchemes: mergeSecuritySchemes(),
    },
};
