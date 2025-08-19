import { useEffect, useMemo, useState } from 'react';
import { api } from './lib/api.js';
import EndpointForm from './components/EndpointForm.jsx';
import EndpointList from './components/EndpointList.jsx';
import EndpointDetail from './components/EndpointDetail.jsx';
import Modal from './components/Modal.jsx';
import Toast from './components/Toast.jsx';
import './index.css';

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selected, setSelected] = useState(null);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.listEndpoints();
      setItems(res.items || []);
    } catch (e) {
      setToast({ message: e.data?.errors?.[0] || 'Failed to load endpoints', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onCreate = async (payload) => {
    try {
      const res = await api.createEndpoint(payload);
      setItems((prev) => [res.item, ...prev]);
      setShowCreate(false);
      setToast({ message: 'Endpoint created', type: 'success' });
    } catch (e) {
      setToast({ message: e.data?.errors?.[0] || 'Create failed', type: 'error' });
    }
  };

  const onEditSubmit = async (payload) => {
    try {
      const res = await api.updateEndpoint(editing.id, payload);
      setItems((prev) => prev.map(i => i.id === editing.id ? res.item : i));
      setEditing(null);
      setToast({ message: 'Changes saved', type: 'success' });
    } catch (e) {
      setToast({ message: e.data?.errors?.[0] || 'Update failed', type: 'error' });
    }
  };

  const onToggle = async (ep) => {
    try {
      const res = await api.updateEndpoint(ep.id, { enabled: !ep.enabled });
      setItems((prev) => prev.map(i => i.id === ep.id ? res.item : i));
      setToast({ message: res.item.enabled ? 'Endpoint enabled' : 'Endpoint disabled', type: 'success' });
    } catch (e) {
      setToast({ message: e.data?.errors?.[0] || 'Toggle failed', type: 'error' });
    }
  };

  const onDelete = async (ep) => {
    if (!confirm(`Delete ${ep.method} ${ep.path}?`)) return;
    try {
      await api.deleteEndpoint(ep.id);
      setItems((prev) => prev.filter(i => i.id !== ep.id));
      if (selected?.id === ep.id) setSelected(null);
      setToast({ message: 'Endpoint deleted', type: 'success' });
    } catch (e) {
      setToast({ message: e.data?.errors?.[0] || 'Delete failed', type: 'error' });
    }
  };

  const copyCurl = async (ep) => {
    const base = (import.meta.env.VITE_API_URL || ' https://my-server-s0lj.onrender.com');
    const curl = ep.method === 'GET'
      ? `curl -X GET ${base}${ep.path}`
      : `curl -X POST ${base}${ep.path} -H "Content-Type: application/json" -d '{"example":123}'`;
    await navigator.clipboard.writeText(curl);
    setToast({ message: 'cURL copied', type: 'success' });
  };

  const selectedFull = useMemo(() => items.find(i => i.id === selected?.id), [items, selected]);

  return (
    <div>
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-brand-600 text-white grid place-items-center font-bold">M</div>
              <div>
                <div className="text-base font-semibold text-gray-800">Mock API Builder</div>
                <div className="text-xs text-gray-500">Quickly create GET/POST mocks with persistence</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="btn btn-primary" onClick={() => setShowCreate(true)}>New endpoint</button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {loading ? (
          <div className="text-sm text-gray-500">Loading…</div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-4">
              <EndpointList
                items={items}
                onView={(ep) => setSelected(ep)}
                onToggle={onToggle}
                onEdit={(ep) => setEditing(ep)}
                onDelete={onDelete}
                onCopyCurl={copyCurl}
              />
            </div>
            <div className="space-y-4">
              {selectedFull ? (
                <EndpointDetail
                  endpoint={selectedFull}
                  onUpdate={async (partial) => {
                    const res = await api.updateEndpoint(selectedFull.id, partial);
                    setItems((prev) => prev.map(i => i.id === selectedFull.id ? res.item : i));
                    setToast({ message: 'Updated', type: 'success' });
                  }}
                  onClearPosts={async () => {
                    await api.clearPosts(selectedFull.id);
                    setToast({ message: 'Cleared', type: 'success' });
                  }}
                />
              ) : (
                <div className="card">
                  <div className="text-sm text-gray-600">Select an endpoint to view details.</div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <Modal open={showCreate} title="Create endpoint" onClose={() => setShowCreate(false)}>
        <EndpointForm onSubmit={onCreate} onCancel={() => setShowCreate(false)} />
      </Modal>

      <Modal open={!!editing} title="Edit endpoint" onClose={() => setEditing(null)}>
        {editing && (
          <EndpointForm
            initial={editing}
            onSubmit={onEditSubmit}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '' })} />
    </div>
  );
}
