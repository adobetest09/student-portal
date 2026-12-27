import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import ChatHistory from '../../components/ChatHistory.jsx';
import Spinner from '../../components/Spinner.jsx';
import { formatDateTime, timeAgo } from '../../utils/format.js';

export default function FeedbackTab({ onChange }) {
  const { adminApi } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(false);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await adminApi('/feedback');
      setItems(d.items);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [adminApi, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((f) => f.message.toLowerCase().includes(q) || f.studentName.toLowerCase().includes(q));
  }, [items, search]);

  const sendReply = async (event) => {
    event.preventDefault();
    if (!reply.trim() || sending) return;
    setSending(true);
    try {
      await adminApi('/feedback/reply', { method: 'POST', body: { message: reply.trim() } });
      setRevision((value) => value + 1);
      setReply('');
      toast.success('Chat reply sent.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Permanently delete this student message from feedback and chat?')) return;
    try {
      await adminApi(`/feedback/${id}`, { method: 'DELETE' });
      setItems((list) => list.filter((f) => f._id !== id));
      onChange?.();
      toast.success('Feedback deleted.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const clearAll = async () => {
    if (!window.confirm(`Permanently delete ALL student feedback, including older entries? Teacher messages will stay in the archive.`)) return;
    try {
      await adminApi('/feedback', { method: 'DELETE' });
      setItems([]);
      onChange?.();
      toast.success('All feedback deleted.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (active) {
    return (
      <div className="space-y-3 max-w-2xl mx-auto">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <button disabled={sending} className="px-4 py-2 text-sm font-bold text-ink bg-white rounded-full" onClick={() => {
            if (reply.trim() && !window.confirm('Discard this unsent reply?')) return;
            setActive(false);
            setReply('');
          }}>← Feedback</button>
          <b className="text-sm text-ink break-all">Student conversation</b>
        </div>
        <ChatHistory revision={revision} onFeedbackDeleted={(id) => {
          setItems((list) => list.filter((item) => item._id !== id));
          onChange?.();
        }} />
        <form onSubmit={sendReply} className="portal-card p-4 rounded-3xl space-y-3">
          <p className="text-sm text-indigo-900">The student sees your two latest replies below the home letter. Deleting one can bring an earlier reply back into view.</p>
          <textarea rows={4} disabled={sending} maxLength={20000} className="portal-input p-3 text-sm" value={reply}
            aria-label="Chat reply" placeholder="Write a chat reply…" onChange={(event) => setReply(event.target.value)} />
          <button type="submit" disabled={!reply.trim() || sending} className="portal-btn rounded-full px-5 py-2 text-sm text-white font-bold">
            {sending ? 'Sending…' : 'Send reply to student'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="portal-card rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-extrabold text-base text-ink">💬 Student feedback ({items.length})</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={load} className="px-3.5 py-1.5 rounded-full bg-white text-ink text-xs font-bold hover:bg-slate-50">
            ↻ Refresh
          </button>
          {items.length > 0 && (
            <button onClick={clearAll} className="px-3.5 py-1.5 rounded-full bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100">
              Delete all feedback
            </button>
          )}
        </div>
      </div>

      <button onClick={() => setActive(true)} className="portal-btn rounded-full px-5 py-2.5 text-sm text-white font-bold">
        Open chat &amp; reply
      </button>
      <p className="text-xs text-slate-600">Only admins can open the full conversation. Students can see their two most recent submissions.</p>

      {items.length > 3 && (
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 Search by name or text…"
          className="portal-input px-4 py-2.5 text-sm"
        />
      )}

      {loading ? (
        <div className="py-10 flex justify-center text-indigo-700">
          <Spinner className="w-7 h-7" />
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-center text-sm text-slate-600 py-8">{items.length ? 'No matches.' : 'No feedback yet.'}</p>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((fb) => (
            <div key={fb._id} className="bg-white rounded-2xl p-4 border border-indigo-100 flex justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 text-xs">
                  <span className="font-extrabold text-indigo-800">{fb.studentName}</span>
                  <span className="text-slate-400" title={formatDateTime(fb.createdAt)}>
                    {timeAgo(fb.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-ink mt-1 whitespace-pre-line break-words">{fb.message}</p>
              </div>
              <button
                onClick={() => remove(fb._id)}
                className="shrink-0 self-start w-8 h-8 rounded-full text-red-500 hover:bg-red-50 text-sm font-bold"
                aria-label="Delete feedback"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
