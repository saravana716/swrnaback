# API docs (Swagger)

## Swagger UI (Augmont + PayU in one page)

`swagger-ui-express` only supports **one** active spec. The app serves a **merged** OpenAPI document so both integrations appear (use the **tag** filter to show only Augmont or PayU).

| What | URL |
|------|-----|
| **Interactive docs** | `http://localhost:5001/api-docs` |
| **Merged OpenAPI JSON** | `http://localhost:5001/api-docs/openapi.json` |
| **Augmont-only JSON** | `http://localhost:5001/api-docs/augmont/openapi.json` |
| **PayU-only JSON** | `http://localhost:5001/api-docs/payu/openapi.json` |

Legacy URLs `/api-docs/augmont` and `/api-docs/payu` **redirect** to `/api-docs`.

Replace host/port with your deployment (`BACKEND_PORT`, default `5001`).

The Swagger page lists **every route**, HTTP method, path parameters, query parameters, and request body shapes (where applicable). Use **Try it out** to call your backend directly.

---

## Quick rules

1. **Base path:** `{HOST}/api/augmont`
2. **Login** (`POST /token`, `POST /v1/auth/login`): send `email` + `password` only — no Augmont Bearer token.
3. **Other `/v1/*` calls:** your app does **not** send Augmont `Authorization`; the server adds it.
4. **Webhooks:** Augmont POSTs to `POST /api/augmont/webhooks/inbound` (optional `AUGMONT_WEBHOOK_INBOUND_TOKEN`).
5. **Environment:** `AUGMONT_API_BASE_URL`, `AUGMONT_EMAIL`, `AUGMONT_PASSWORD`, `BACKEND_PORT`

**PayU:** base path `{HOST}/api/payu` — `PAYU_KEY`, `PAYU_SALT` (see `src/swagger/payu-openapi.js`).

---

## Source files

| Spec | File |
|------|------|
| Merged (Swagger UI) | `src/swagger/combined-openapi.js` |
| Augmont only | `src/swagger/augmont-openapi.js` |
| PayU only | `src/swagger/payu-openapi.js` |

Edit the augmont/payu files, then update `combined-openapi.js` if you change merge logic.
