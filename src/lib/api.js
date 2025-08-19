const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

async function request(path, opts = {}) {
    const res = await fetch(`${API}${path}`, {
        ...opts,
        headers: {
            'Content-Type': 'application/json',
            ...(opts.headers || {})
        }
    });
    const text = await res.text();
    let data = null;
    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        data = { raw: text };
    }
    if (!res.ok) {
        const err = new Error('Request failed');
        err.status = res.status;
        err.data = data;
        throw err;
    }
    return data;
}

export const api = {
    listEndpoints: () => request('/api/endpoints'),
    createEndpoint: (payload) => request('/api/endpoints', { method: 'POST', body: JSON.stringify(payload) }),
    updateEndpoint: (id, payload) => request(`/api/endpoints/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    deleteEndpoint: (id) => request(`/api/endpoints/${id}`, { method: 'DELETE' }),
    listPosts: (id, limit = 100) => request(`/api/endpoints/${id}/posts?limit=${limit}`),
    clearPosts: (id) => request(`/api/endpoints/${id}/clear`, { method: 'POST' })
};
