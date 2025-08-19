import { useState } from 'react';
import JsonField from './JsonField.jsx';

const defaultGet = { hello: 'world' };

export default function EndpointForm({ initial, onSubmit, onCancel }) {
    const [method, setMethod] = useState(initial?.method || 'GET');
    const [path, setPath] = useState(initial?.path || '/example');
    const [getResponse, setGetResponse] = useState(initial?.getResponse ?? defaultGet);
    const [enabled, setEnabled] = useState(initial?.enabled ?? true);
    const [errors, setErrors] = useState([]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const errs = [];
        if (!path || !path.startsWith('/')) errs.push('Path must start with /');
        if (!['GET', 'POST'].includes(method)) errs.push('Method must be GET or POST');
        if (method === 'GET' && typeof getResponse === 'undefined') errs.push('GET requires a JSON response');
        setErrors(errs);
        if (errs.length) return;

        const payload = { method, path };
        if (method === 'GET') payload.getResponse = getResponse;
        payload.enabled = enabled;
        onSubmit?.(payload);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 text-gray-800">
            {errors.length > 0 && (
                <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {errors.map((e, i) => <div key={i}>• {e}</div>)}
                </div>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                    <label className="block text-sm font-medium mb-1">Method</label>
                    <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
                        <option>GET</option>
                        <option>POST</option>
                    </select>
                </div>
                <div className="sm:col-span-2">
                    <label className="block text-sm font-medium mb-1">Path</label>
                    <input className="input" value={path} onChange={(e) => setPath(e.target.value)} placeholder="/users" />
                </div>
            </div>

            {method === 'GET' && (
                <div>
                    <label className="block text-sm font-medium mb-1">GET response JSON</label>
                    <JsonField value={getResponse} onChange={setGetResponse} rows={10} />
                </div>
            )}

            <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
                    Enabled
                </label>
                <div className="flex gap-2">
                    <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
                    <button type="submit" className="btn btn-primary">{initial ? 'Save changes' : 'Create endpoint'}</button>
                </div>
            </div>
        </form>
    );
}
