/**
 * OpenAPI `servers` for Swagger UI and /api-docs/*.json — avoid hardcoded localhost in production.
 */

const trimTrailingSlash = (u) => (typeof u === 'string' ? u.replace(/\/$/, '') : u);

/**
 * @param {import('express').Request} req
 * @returns {{ url: string, description: string }[]}
 */
function buildOpenApiServers(req) {
    const protoRaw =
        req.get('x-forwarded-proto') || req.protocol || 'http';
    const proto = String(protoRaw).split(',')[0].trim();
    const hostRaw = req.get('x-forwarded-host') || req.get('host') || '';
    const host = String(hostRaw).split(',')[0].trim();

    const fromRequest =
        host && proto ? { url: `${proto}://${host}`, description: 'Current host (from this request)' } : null;

    const envUrl = process.env.PUBLIC_API_BASE_URL;
    const fromEnv = envUrl
        ? {
              url: trimTrailingSlash(envUrl.trim()),
              description: 'PUBLIC_API_BASE_URL (set in deployment env)',
          }
        : null;

    const list = [];
    if (fromEnv) list.push(fromEnv);
    if (fromRequest) list.push(fromRequest);
    if (!list.length) {
        list.push({
            url: 'http://localhost:5001',
            description: 'Fallback when host cannot be inferred',
        });
    }
    return list;
}

/**
 * @param {object} spec - OpenAPI root object (mutates a clone in callers)
 * @param {import('express').Request} req
 */
function withDynamicServers(spec, req) {
    const next = JSON.parse(JSON.stringify(spec));
    next.servers = buildOpenApiServers(req);
    return next;
}

module.exports = {
    buildOpenApiServers,
    withDynamicServers,
};
