import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { loadState, saveState, newId, appendPost, readPosts, clearPosts } from './storage.js';
import { validateEndpointPayload } from './validate.js';

const app = express();
const PORT = process.env.PORT || 4000;

// In-memory registry
let endpoints = []; // [{id, method, path, getResponse, enabled, createdAt}]
let routeMap = new Map(); // key = METHOD:PATH -> endpoint

function rebuildRouteMap() {
    routeMap = new Map();
    for (const ep of endpoints) {
        if (ep.enabled) {
            routeMap.set(`${ep.method}:${ep.path}`, ep);
        }
    }
}

function sanitizePath(p) {
    if (!p.startsWith('/')) p = '/' + p;
    // normalize: remove trailing slash (except root)
    if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
    return p;
}

// Middleware
app.use(helmet());
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type'] }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// Health
app.get('/health', (req, res) => res.json({ ok: true }));

// API: list endpoints
app.get('/api/endpoints', (req, res) => {
    res.json({ items: endpoints });
});

// API: create endpoint
app.post('/api/endpoints', async (req, res) => {
    const body = req.body || {};
    const { ok, errors, method } = validateEndpointPayload(body);
    if (!ok) return res.status(400).json({ errors });

    const path = sanitizePath(body.path);
    const key = `${method}:${path}`;

    if (routeMap.has(key)) {
        return res.status(409).json({ errors: ['An endpoint with the same method and path already exists'] });
    }

    const ep = {
        id: newId(),
        method,
        path,
        getResponse: method === 'GET' ? body.getResponse : undefined,
        enabled: true,
        createdAt: new Date().toISOString()
    };
    endpoints.push(ep);
    await saveState(endpoints);
    rebuildRouteMap();
    res.status(201).json({ item: ep });
});

// API: update endpoint
app.put('/api/endpoints/:id', async (req, res) => {
    const { id } = req.params;
    const idx = endpoints.findIndex(e => e.id === id);
    if (idx === -1) return res.status(404).json({ errors: ['Not found'] });

    const incoming = req.body || {};
    // Partial updates allowed: enabled, path, getResponse (if GET)
    if (typeof incoming.enabled !== 'undefined') {
        endpoints[idx].enabled = !!incoming.enabled;
    }
    if (typeof incoming.path === 'string') {
        const newPath = sanitizePath(incoming.path);
        const key = `${endpoints[idx].method}:${newPath}`;
        const collision = endpoints.some(e => e.id !== id && e.enabled && `${e.method}:${e.path}` === key);
        if (collision) {
            return res.status(409).json({ errors: ['Another enabled endpoint already uses this method and path'] });
        }
        endpoints[idx].path = newPath;
    }
    if (endpoints[idx].method === 'GET' && typeof incoming.getResponse !== 'undefined') {
        endpoints[idx].getResponse = incoming.getResponse;
    }

    await saveState(endpoints);
    rebuildRouteMap();
    res.json({ item: endpoints[idx] });
});

// API: delete endpoint
app.delete('/api/endpoints/:id', async (req, res) => {
    const { id } = req.params;
    const idx = endpoints.findIndex(e => e.id === id);
    if (idx === -1) return res.status(404).json({ errors: ['Not found'] });

    const [removed] = endpoints.splice(idx, 1);
    await saveState(endpoints);
    rebuildRouteMap();
    res.json({ item: removed });
});

// API: get captured posts (latest first, limit up to 500)
app.get('/api/endpoints/:id/posts', async (req, res) => {
    const { id } = req.params;
    const ep = endpoints.find(e => e.id === id);
    if (!ep) return res.status(404).json({ errors: ['Not found'] });
    if (ep.method !== 'POST') return res.status(400).json({ errors: ['Not a POST endpoint'] });

    const limit = Math.min(Math.max(parseInt(req.query.limit || '100', 10) || 100, 1), 500);
    const items = await readPosts(id, limit);
    res.json({ items });
});

// API: clear captured posts
app.post('/api/endpoints/:id/clear', async (req, res) => {
    const { id } = req.params;
    const ep = endpoints.find(e => e.id === id);
    if (!ep) return res.status(404).json({ errors: ['Not found'] });
    if (ep.method !== 'POST') return res.status(400).json({ errors: ['Not a POST endpoint'] });

    await clearPosts(id);
    res.json({ cleared: true });
});

// Catch-all mock handler (after API routes)
app.use(async (req, res, next) => {
    const method = req.method.toUpperCase();
    if (!['GET', 'POST'].includes(method)) return next();

    const path = req.path.length > 1 && req.path.endsWith('/') ? req.path.slice(0, -1) : req.path;
    const key = `${method}:${path}`;
    const ep = routeMap.get(key);
    if (!ep) return next();

    if (method === 'GET') {
        res.status(200).json(ep.getResponse);
        return;
    }

    if (method === 'POST') {
        if (!req.is('application/json')) {
            return res.status(415).json({ errors: ['Content-Type must be application/json'] });
        }
        const payload = req.body;
        const item = {
            id: newId(),
            timestamp: new Date().toISOString(),
            path: ep.path,
            payload
        };
        try {
            await appendPost(ep.id, item);
        } catch (e) {
            // Still return success but include a warning
            return res.status(500).json({ errors: ['Failed to persist payload'], detail: String(e) });
        }
        // Echo back with metadata
        res.status(201).json({ status: 'stored', item });
        return;
    }

    next();
});

// 404 for non-matched
app.use((req, res) => {
    res.status(404).json({ errors: ['No matching route'] });
});

// Boot
const start = async () => {
    endpoints = await loadState();
    // Sanitize and normalize
    endpoints = endpoints.map(e => ({
        ...e,
        method: (e.method || 'GET').toUpperCase(),
        path: e.path ? sanitizePath(e.path) : '/missing',
        enabled: typeof e.enabled === 'boolean' ? e.enabled : true
    }));
    await saveState(endpoints);
    rebuildRouteMap();

    app.listen(PORT, () => console.log(`Mock API server on http://localhost:${PORT}`));
};

start();
