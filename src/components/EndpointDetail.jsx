import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import JsonField from './JsonField.jsx';

export default function EndpointDetail({ endpoint, onUpdate, onClearPosts }) {
    const [posts, setPosts] = useState([]);
    const [loadingPosts, setLoadingPosts] = useState(false);

    const isGet = endpoint.method === 'GET';
    const isPost = endpoint.method === 'POST';

    useEffect(() => {
        let active = true;
        async function load() {
            if (!isPost) return;
            setLoadingPosts(true);
            try {
                const res = await api.listPosts(endpoint.id, 100);
                if (active) setPosts(res.items || []);
            } finally {
                setLoadingPosts(false);
            }
        }
        load();
        return () => { active = false; };
    }, [endpoint.id, isPost]);

    const handleSaveGetResponse = async (v) => {
        await onUpdate({ getResponse: v });
    };

    return (
        <div className="space-y-4">
            <div className="card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <span className={`badge ${isGet ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{endpoint.method}</span>
                        <span className="font-mono text-xs">{endpoint.path}</span>
                    </div>
                    <div className="text-xs text-gray-500">Created: {new Date(endpoint.createdAt).toLocaleString()}</div>
                </div>
            </div>

            {isGet && (
                <div className="card space-y-3">
                    <div className="text-sm font-semibold">GET response JSON</div>
                    <JsonField value={endpoint.getResponse} onChange={handleSaveGetResponse} rows={12} />
                    <div className="text-xs text-gray-500">
                        Changes save instantly.
                    </div>
                </div>
            )}

            {isPost && (
                <div className="card">
                    <div className="mb-3 flex items-center justify-between">
                        <div className="text-sm font-semibold">Captured POST payloads (latest 100)</div>
                        <div className="flex gap-2">
                            <button className="btn btn-secondary"
                                onClick={async () => {
                                    await onClearPosts();
                                    const res = await api.listPosts(endpoint.id, 100);
                                    setPosts(res.items || []);
                                }}
                            >Clear</button>
                            <button className="btn btn-secondary"
                                onClick={() => {
                                    const blob = new Blob([JSON.stringify(posts, null, 2)], { type: 'application/json' });
                                    const a = document.createElement('a');
                                    a.href = URL.createObjectURL(blob);
                                    a.download = 'posts.json';
                                    a.click();
                                }}
                            >Download JSON</button>
                        </div>
                    </div>
                    {loadingPosts ? (
                        <div className="text-sm text-gray-500">Loading…</div>
                    ) : posts.length === 0 ? (
                        <div className="text-sm text-gray-500">No captured payloads yet.</div>
                    ) : (
                        <ul className="space-y-2 max-h-96 overflow-auto">
                            {posts.map((p) => (
                                <li key={p.id} className="rounded-md border border-gray-200 p-3">
                                    <div className="mb-1 flex items-center justify-between text-xs text-gray-500">
                                        <span>{new Date(p.timestamp).toLocaleString()}</span>
                                        <span className="font-mono">{p.id}</span>
                                    </div>
                                    <pre className="overflow-auto rounded bg-gray-50 p-2 text-xs">{JSON.stringify(p.payload, null, 2)}</pre>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}

            <div className="card">
                <div className="text-sm font-semibold mb-2">Usage examples</div>
                <div className="space-y-2 text-xs">
                    <div className="font-medium">cURL</div>
                    <pre className="overflow-auto rounded bg-gray-50 p-2">
                        {endpoint.method === 'GET'
                            ? `curl -X GET ${location.origin.replace('5173', '4000')}${endpoint.path}`
                            : `curl -X POST ${location.origin.replace('5173', '4000')}${endpoint.path} -H "Content-Type: application/json" -d '{"example":123}'`}
                    </pre>
                </div>
            </div>
        </div>
    );
}
