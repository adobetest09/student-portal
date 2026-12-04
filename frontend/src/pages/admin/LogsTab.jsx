import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import { formatDateTime, shortDevice } from '../../utils/format.js';

export default function LogsTab({ onChange }) {
  const { adminApi } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = status === 'all' ? '' : `?status=${status}`;
      const d = await adminApi(`/logs${q}`);
      setItems(d.items);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [adminApi, status, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id) => {
    try {
      await adminApi(`/logs/${id}`, { method: 'DELETE' });
      setItems((list) => list.filter((l) => l._id !== id));
      onChange?.();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const clearAll = async () => {
    if (!window.confirm('Delete ALL login logs? This cannot be undone.')) return;
    try {
      await adminApi('/logs', { method: 'DELETE' });
      setItems([]);
      onChange?.();
      toast.success('Login logs cleared.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="portal-card rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-extrabold text-base text-ink">🎓 Login history ({items.length})</h2>
        <div className="flex flex-wrap gap-2">
          <div className="flex gap-1 bg-white/80 rounded-full p-1">
            {[
              ['all', 'All'],
              ['success', '✓ Success'],
              ['failed', '✕ Failed'],
            ].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setStatus(key)}
                className={`px-3 py-1 rounded-full text-xs font-bold ${status === key ? 'bg-royal text-white' : 'text-ink'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <button onClick={load} className="px-3.5 py-1.5 rounded-full bg-white text-ink text-xs font-bold hover:bg-slate-50">
            ↻
          </button>
          {items.length > 0 && (
            <button onClick={clearAll} className="px-3.5 py-1.5 rounded-full bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100">
              🗑️ Clear all
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-10 flex justify-center text-indigo-700">
          <Spinner className="w-7 h-7" />
        </div>
      ) : items.length === 0 ? (
        <p className="text-center text-sm text-slate-600 py-8">No logins recorded.</p>
      ) : (
        <div className="space-y-2">
          {items.map((log) => (
            <div
              key={log._id}
              className="bg-white px-4 py-2.5 rounded-xl grid grid-cols-[auto_1fr_auto] sm:grid-cols-[auto_1.2fr_1fr_1.2fr_auto] items-center gap-x-3 gap-y-0.5 text-xs sm:text-sm text-ink"
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                  log.success ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
                }`}
                title={log.success ? 'Successful login' : 'Wrong password'}
              >
                {log.success ? '✓' : '✕'}
              </span>
              <span className="font-bold truncate">
                {log.name}
                {log.role === 'admin' && <span className="ml-1 text-[10px] text-amber-600">(admin)</span>}
              </span>
              <span className="hidden sm:block text-slate-500 truncate">{shortDevice(log.userAgent)}</span>
              <span className="hidden sm:block text-slate-500">{formatDateTime(log.createdAt)}</span>
              <button
                onClick={() => remove(log._id)}
                className="text-slate-400 hover:text-red-500 font-bold px-1"
                aria-label="Delete log"
              >
                ✕
              </button>
              <span className="col-span-3 sm:hidden text-[11px] text-slate-500 pl-9">
                {formatDateTime(log.createdAt)} · {shortDevice(log.userAgent)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
