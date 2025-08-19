export default function Modal({ open, title, children, onClose }) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-40 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/30" onClick={onClose} />
            <div className="relative z-50 w-full max-w-2xl rounded-xl bg-white p-5 shadow-xl">
                <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <button className="btn btn-secondary !px-2" onClick={onClose}>✕</button>
                </div>
                {children}
            </div>
        </div>
    );
}
