import { useState, useEffect } from 'react';

export default function JsonField({ value, onChange, rows = 8 }) {
    const [text, setText] = useState(() => JSON.stringify(value ?? {}, null, 2));
    const [error, setError] = useState('');

    useEffect(() => {
        // Sync external value into editor when container updates (e.g., editing existing)
        if (typeof value !== 'undefined') {
            setText(JSON.stringify(value, null, 2));
            setError('');
        }
    }, [value]);

    const handleChange = (t) => {
        setText(t);
        try {
            const v = JSON.parse(t || '{}');
            setError('');
            onChange?.(v);
        } catch (e) {
            setError(String(e.message));
        }
    };

    return (
        <div>
            <textarea
                className={`input font-mono text-xs h-[${rows * 24}px]`}
                style={{ height: rows * 24 }}
                value={text}
                onChange={(e) => handleChange(e.target.value)}
                spellCheck={false}
            />
            <div className="mt-1 text-xs">
                {error ? (
                    <span className="badge bg-red-100 text-red-700">Invalid JSON: {error}</span>
                ) : (
                    <span className="badge bg-green-100 text-green-700">Valid JSON</span>
                )}
            </div>
        </div>
    );
}
