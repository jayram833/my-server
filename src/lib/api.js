const API = import.meta.env.VITE_API_URL || 'https://my-server-s0lj.onrender.com';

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



fetch("https://my-server-s0lj.onrender.com/api/endpoints", {
    "headers": {
        "accept": "*/*",
        "accept-language": "en-IN,en-US;q=0.9,en;q=0.8,mr-IN;q=0.7,mr;q=0.6,en-GB;q=0.5",
        "cache-control": "no-cache",
        "content-type": "application/json",
        "pragma": "no-cache",
        "priority": "u=1, i",
        "sec-ch-ua": "\"Not)A;Brand\";v=\"8\", \"Chromium\";v=\"138\", \"Google Chrome\";v=\"138\"",
        "sec-ch-ua-mobile": "?0",
        "sec-ch-ua-platform": "\"macOS\"",
        "sec-fetch-dest": "empty",
        "sec-fetch-mode": "cors",
        "sec-fetch-site": "cross-site"
    },
    "referrer": "http://localhost:5173/",
    "body": null,
    "method": "GET",
    "mode": "cors",
    "credentials": "omit"
});