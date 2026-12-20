import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { formatPortalTime } from '../utils/format.js';
import SectionHeader from './SectionHeader.jsx';

export default function ChatHistory({ admin, revision = 0 }) {
  const { studentApi, adminApi } = useAuth();
  const request = admin ? adminApi : studentApi;
  const [page, setPage] = useState({ items: [], next: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const viewport = useRef(null);
  const sequence = useRef(0);
  const anchor = useRef(null);

  const load = useCallback(async (before) => {
    const current = ++sequence.current;
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (before) params.set('before', before);
    try {
      const path = before ? '/feedback/chat?' + params : '/feedback/chat';
      const data = await request(path);
      if (sequence.current !== current) return;
      const box = viewport.current;
      anchor.current = before ? box.scrollHeight - box.scrollTop : 0;
      setPage((prev) => before ? { items: [...data.items, ...prev.items], next: data.next } : data);
    } catch (err) {
      if (sequence.current === current) setError(err.message);
    } finally {
      if (sequence.current === current) setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    load();
    return () => { sequence.current++; };
  }, [load, revision]);

  useLayoutEffect(() => {
    const box = viewport.current;
    if (anchor.current === null) return;
    const offset = anchor.current;
    box.scrollTop = box.scrollHeight - offset;
    anchor.current = null;
    // A late web font can change bubble heights on the first page.
    if (offset === 0 && document.fonts?.status === 'loading') {
      let pin = true;
      const release = () => { pin = false; };
      box.addEventListener('wheel', release);
      box.addEventListener('touchstart', release);
      box.addEventListener('keydown', release);
      document.fonts.ready.then(() => {
        if (pin) box.scrollTop = box.scrollHeight;
      });
      return () => {
        release();
        box.removeEventListener('wheel', release);
        box.removeEventListener('touchstart', release);
        box.removeEventListener('keydown', release);
      };
    }
  }, [page]);

  return (
    <section id="all-chats" className="portal-card scroll-mt-5 rounded-3xl p-4 sm:p-5 min-w-0">
      <SectionHeader icon="💬" title="All the Chats" round right={
        <button type="button" disabled={loading} onClick={() => load()}
          className="text-xs font-bold text-indigo-800 px-3 py-2 rounded-full bg-white disabled:opacity-60">
          {loading ? 'Loading…' : '↻ Refresh'}
        </button>
      } />
      {error && <p role="alert" className="text-sm text-red-700 mb-2">{error} Use Refresh to try again.</p>}
      <div ref={viewport} tabIndex={0} role="region" aria-label="Conversation" aria-busy={loading}
        className="letter-scrollbar overflow-y-auto rounded-2xl bg-gradient-to-b from-indigo-100/80 to-violet-100 border border-indigo-100 p-3 sm:p-4 space-y-3 focus-visible:outline-indigo-500"
        style={{ maxHeight: 'min(58vh, 500px)', overflowAnchor: 'none' }}>
        {page.next && (
          <button type="button" disabled={loading} onClick={() => load(page.next)}
            className="block mx-auto bg-white text-indigo-800 text-xs font-bold px-4 py-2 rounded-full">
            Load earlier messages ↑
          </button>
        )}
        {!page.items.length && !error && (
          <p className="text-sm text-center text-slate-600 py-5">{loading ? 'Opening conversation…' : 'No messages yet.'}</p>
        )}
        {page.items.map((entry) => {
          const feedback = entry.kind === 'feedback';
          const mine = admin ? !feedback : feedback;
          return (
            <article key={entry._id} className={'w-fit max-w-[90%] rounded-2xl shadow-sm px-4 py-3 ' +
              (mine ? 'ml-auto bg-indigo-700 text-white rounded-br-sm' : 'bg-white text-ink rounded-bl-sm')}>
              <div className={'font-extrabold text-xs mb-1 ' + (mine ? 'text-indigo-100' : 'text-indigo-700')}>
                {mine ? 'You' : feedback ? 'Student' : 'Teacher'}
                {entry.title && <span className="font-semibold break-words"> · {entry.title}</span>}
                {entry.kind === 'reply' && ' · Reply'}
              </div>
              <p dir="auto" className="text-sm sm:text-[15px] whitespace-pre-wrap leading-relaxed [overflow-wrap:anywhere]">{entry.message}</p>
              <time dateTime={entry.sentAt} className={'block mt-2 text-right text-[11px] font-medium ' + (mine ? 'text-indigo-100' : 'text-slate-600')}>
                {formatPortalTime(entry.sentAt)}
              </time>
            </article>
          );
        })}
      </div>
    </section>
  );
}
