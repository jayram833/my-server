export function validateEndpointPayload(body) {
    const errors = [];

    const method = (body.method || '').toUpperCase();
    if (!['GET', 'POST'].includes(method)) {
        errors.push('method must be GET or POST');
    }
    if (typeof body.path !== 'string' || !body.path.startsWith('/')) {
        errors.push('path must be a string starting with /');
    }
    if (method === 'GET') {
        // GET requires a valid JSON response
        if (typeof body.getResponse === 'undefined') {
            errors.push('getResponse is required for GET endpoints');
        }
    }

    return { ok: errors.length === 0, errors, method };
}
