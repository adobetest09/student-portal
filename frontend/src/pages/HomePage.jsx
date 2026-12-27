import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import { ImagesIllustration, VideoIllustration } from '../components/Illustrations.jsx';
import { greeting, formatPortalTime } from '../utils/format.js';

const MAX_FEEDBACK = 2000;

function MediaCard({ to, label, count, children }) {
  const hasCount = Number.isInteger(count);
  const compact = hasCount ? ' max-[380px]:px-1 max-[380px]:gap-1 max-[380px]:text-[11px]' : '';
  return (
    <Link
      to={to}
      className="portal-card rounded-3xl p-4 sm:p-5 flex flex-col items-center justify-between hover:-translate-y-1 hover:shadow-2xl transition duration-300 group"
    >
      <div className="w-28 h-24 sm:w-36 sm:h-28 flex items-center justify-center my-1 group-hover:scale-105 transition-transform duration-300">
        {children}
      </div>
      <span className={'portal-btn w-full py-2.5 px-3 rounded-full text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 mt-2' + compact}>
        <span>{label}</span>
        {hasCount ? (
          <span className="inline-flex min-w-[1.25rem] justify-center rounded-full bg-white px-1.5 text-[11px] leading-4 sm:py-0.5 font-extrabold tabular-nums text-indigo-800">
            {count}
          </span>
        ) : (
          <span className="group-hover:translate-x-1 transition-transform">→</span>
        )}
      </span>
    </Link>
  );
}

export default function HomePage() {
  const { content, contentError } = useOutletContext();
  const { student, studentApi } = useAuth();
  const toast = useToast();

  const [revision, setRevision] = useState(0);
  const [recent, setRecent] = useState(null);
  const [recentError, setRecentError] = useState('');

  useEffect(() => {
    let active = true;
    let latest = 0;
    async function refresh() {
      const current = ++latest;
      try {
        const data = await studentApi('/feedback/recent');
        if (active && current === latest) {
          setRecent(data);
          setRecentError('');
        }
      } catch (err) {
        if (active && current === latest) {
          setRecent(null);
          setRecentError(err.message);
        }
      }
    }
    refresh();
    window.addEventListener('focus', refresh);
    return () => {
      active = false;
      window.removeEventListener('focus', refresh);
    };
  }, [studentApi, revision]);

  // Also accept the previous API response while the backend is redeploying.
  const teacherReplies = recent?.replies ?? (recent?.reply ? [recent.reply] : []);

  const [feedback, setFeedback] = useState('');
  const [feedbackError, setFeedbackError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!feedback.trim()) {
      setFeedbackError('Please write your feedback first.');
      return;
    }
    setSending(true);
    try {
      await studentApi('/feedback', { method: 'POST', body: { message: feedback.trim() } });
      setFeedback('');
      setFeedbackError('');
      setRevision((value) => value + 1);
      setSent(true);
      toast.success('Thank you! Your feedback has been sent.');
      setTimeout(() => setSent(false), 4000);
    } catch (err) {
      setFeedbackError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-2xl w-full mx-auto px-4 pt-6 pb-2 space-y-5 stagger">
      {/* Greeting */}
      <div className="text-center sm:text-left">
        <p className="text-indigo-900/80 text-sm font-semibold">{greeting()},</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
          {student?.name || 'Student'} <span className="inline-block animate-float">👋</span>
        </h1>
      </div>

      {/* Media shortcuts */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
        <MediaCard to="/gallery/images" label="See Images" count={recent?.imageCount}>
          <ImagesIllustration className="w-full h-full drop-shadow-md" />
        </MediaCard>
        <MediaCard to="/gallery/videos" label="See Videos">
          <VideoIllustration className="w-full h-full drop-shadow-md" />
        </MediaCard>
      </div>

      {/* Admin letter */}
      <section className="portal-card rounded-3xl p-5 sm:p-6">
        <SectionHeader icon="📄" title={content?.letterTitle || 'Our Message'} />
        {contentError ? (
          <p className="text-sm text-red-600 font-semibold">⚠️ {contentError}</p>
        ) : !content ? (
          <div className="space-y-2.5 py-1">
            {[100, 92, 96, 70, 88].map((w, i) => (
              <div key={i} className="skeleton h-3.5 rounded-full" style={{ width: `${w}%` }} />
            ))}
          </div>
        ) : (
          <div className="max-h-64 overflow-y-auto letter-scrollbar pr-3 text-ink text-sm sm:text-[15px] leading-relaxed whitespace-pre-line font-medium">
            {content.letterBody}
          </div>
        )}
        {teacherReplies.length > 0 && (
          <div className="mt-4 border-t border-indigo-200 pt-4">
            <h3 className="text-sm font-bold text-indigo-900">
              {teacherReplies.length === 1 ? 'Latest teacher reply' : 'Latest teacher replies'}
            </h3>
            <div className="mt-2 space-y-2">
              {teacherReplies.slice(0, 2).map((reply, index) => (
                <div key={reply.sentAt + '-' + index} className="rounded-2xl bg-white/90 border border-indigo-100 p-3.5">
                  <time dateTime={reply.sentAt} className="block text-xs text-indigo-700 font-semibold">
                    {formatPortalTime(reply.sentAt)}
                  </time>
                  <p dir="auto" className="mt-1 text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">{reply.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Feedback */}
      <section className="portal-card rounded-3xl p-5 sm:p-6">
        <SectionHeader icon="💬" title="Your Reply" round />
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <textarea
              disabled={sending}
              rows={4}
              value={feedback}
              maxLength={MAX_FEEDBACK}
              onChange={(e) => {
                setFeedback(e.target.value);
                if (feedbackError) setFeedbackError('');
              }}
              placeholder="Tum apna jawab yahan likh sakti ho, agar kuch bhi tum kahna chaho…"
              className="portal-input text-sm sm:text-base p-3.5 resize-y min-h-[110px]"
            />
            <span className="absolute bottom-2.5 right-3 text-[10px] font-semibold text-slate-400">
              {feedback.length}/{MAX_FEEDBACK}
            </span>
          </div>

          {feedbackError && <p className="text-red-600 text-xs font-semibold">⚠️ {feedbackError}</p>}
          {sent && (
            <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold animate-fade-up">
              ✅ Thank you! Your feedback has been received.
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="portal-btn w-full py-3 rounded-full text-white font-bold text-base flex items-center justify-center gap-2"
          >
            {sending ? (
              <>
                <Spinner /> Sending…
              </>
            ) : (
              <span>✈️ Submit</span>
            )}
          </button>
        </form>
        {(recent?.items?.length > 0 || recentError) && (
          <div className="mt-5 border-t border-indigo-200 pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-sm text-indigo-900">Your recent replies</h3>
              <button type="button" onClick={() => setRevision((value) => value + 1)}
                className="rounded-full bg-white text-indigo-800 font-bold text-xs px-3 py-2">↻ Refresh</button>
            </div>
            {recentError && <p role="alert" className="text-xs mt-2 text-red-700">{recentError}</p>}
            {recent?.items?.map((item) => (
              <article key={item._id} className="rounded-2xl bg-white/90 p-3.5 mt-2 border border-indigo-100">
                <time dateTime={item.createdAt} className="block text-xs text-indigo-700 font-semibold">
                  {formatPortalTime(item.createdAt)}
                </time>
                <p dir="auto" className="mt-1 text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">{item.message}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
