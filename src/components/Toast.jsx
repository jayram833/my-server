import { useEffect } from 'react';

export default function Toast({ message, type = 'success', onClose, duration = 2500 }) {
    useEffect(() => {
        const t = setTimeout(() => onClose?.(), duration);
        return () => clearTimeout(t);
    }, [message, duration, onClose]);

    if (!message) return null;
    return (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2">
            <div
                className={`rounded-md px-4 py-2 text-sm shadow-lg ${type === 'error' ? 'bg-red-600 text-white' : 'bg-gray-900 text-white'
                    }`}
            >
                {message}
            </div>
        </div>
    );
}
