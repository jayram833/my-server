export default function EndpointList({ items, onView, onToggle, onEdit, onDelete, onCopyCurl }) {
    if (!items?.length) {
        return (
            <div className="card">
                <div className="text-sm text-gray-600">No endpoints yet. Create one to get started.</div>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-xl border text-gray-800 border-gray-200">
            <table className="min-w-full divide-y divide-gray-200 bg-white">
                <thead className="bg-gray-50">
                    <tr className="text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                        <th className="px-4 py-3">Method</th>
                        <th className="px-4 py-3">Path</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {items.map((ep) => (
                        <tr key={ep.id} className="text-sm">
                            <td className="px-4 py-3">
                                <span className={`badge ${ep.method === 'GET' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                    {ep.method}
                                </span>
                            </td>
                            <td className="px-4 py-3 font-mono text-xs">{ep.path}</td>
                            <td className="px-4 py-3">
                                <span className={`badge ${ep.enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-700'}`}>
                                    {ep.enabled ? 'Enabled' : 'Disabled'}
                                </span>
                            </td>
                            <td className="px-4 py-3">
                                <div className="flex flex-wrap gap-2">
                                    <button className="btn btn-secondary" onClick={() => onView(ep)}>View</button>
                                    <button className="btn btn-secondary" onClick={() => onCopyCurl(ep)}>Copy cURL</button>
                                    <button className="btn btn-secondary" onClick={() => onEdit(ep)}>Edit</button>
                                    <button className="btn btn-secondary" onClick={() => onToggle(ep)}>{ep.enabled ? 'Disable' : 'Enable'}</button>
                                    <button className="btn bg-red-600 text-white hover:bg-red-700" onClick={() => onDelete(ep)}>Delete</button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
