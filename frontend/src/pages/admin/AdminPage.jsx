import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import BackgroundOrbs from '../../components/BackgroundOrbs.jsx';
import { formatPortalTime } from '../../utils/format.js';
import AdminLogin from './AdminLogin.jsx';
import LetterTab from './LetterTab.jsx';
import MediaTab from './MediaTab.jsx';
import FeedbackTab from './FeedbackTab.jsx';
import LogsTab from './LogsTab.jsx';

const TABS = [
  { id: 'letter', label: 'Message & Text', icon: '📄' },
  { id: 'media', label: 'Photos & Videos', icon: '☁️' },
  { id: 'feedback', label: 'Feedback', icon: '💬' },
  { id: 'logs', label: 'Login Logs', icon: '🎓' },
];

function StatCard({ icon, label, value, tone }) {
  return (
    <div className="portal-card rounded-2xl p-4 flex items-center gap-3">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 ${tone}`}>{icon}</div>
      <div>
        <p className="text-2xl font-extrabold text-ink leading-none">{value ?? '–'}</p>
        <p className="text-[11px] font-bold uppercase tracking-wide text-indigo-900/60 mt-1">{label}</p>
      </div>
    </div>
  );
}

function Dashboard() {
  const { adminApi, logoutAdmin } = useAuth();
  const [tab, setTab] = useState('letter');
  const [stats, setStats] = useState(null);

  const [statsError, setStatsError] = useState(false);

  const loadStats = useCallback(() => {
    setStatsError(false);
    adminApi('/stats').then(setStats).catch(() => setStatsError(true));
  }, [adminApi]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return (
    <div className="relative z-10 max-w-5xl mx-auto px-4 pt-6 pb-16">
      <div className="navbar-gradient text-white rounded-3xl px-5 py-4 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-extrabold text-lg sm:text-xl">🛡️ Admin Dashboard</p>
          <p className="text-xs text-indigo-200">Manage everything students see on the portal</p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 font-bold text-xs transition"
          >
            Open Portal ↗
          </a>
          <button
            onClick={logoutAdmin}
            className="px-4 py-2 rounded-full bg-red-500/80 hover:bg-red-500 font-bold text-xs transition"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <StatCard icon="🖼️" label="Photos" value={stats?.images} tone="bg-sky-100" />
        <StatCard icon="🎬" label="Videos" value={stats?.videos} tone="bg-violet-100" />
        <StatCard icon="💬" label="Feedback" value={stats?.feedback} tone="bg-pink-100" />
        <StatCard icon="🎓" label="Student logins" value={stats?.logins} tone="bg-amber-100" />
      </div>

      <div className="portal-card rounded-2xl px-4 py-3 mb-5 text-sm text-ink">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wide text-indigo-800">Last successful student login</h2>
            {statsError ? 'Unable to refresh. Please try again.' : !stats ? 'Loading…' : stats.lastStudentLogin ? (
              <p className="font-bold mt-1 break-words">
                {stats.lastStudentLogin.name} · {formatPortalTime(stats.lastStudentLogin.createdAt)}
              </p>
            ) : 'No successful student logins recorded.'}
          </div>
          <button onClick={loadStats} className="text-xs text-indigo-800 font-bold rounded-full bg-white px-3 py-2">↻ Refresh</button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`py-2.5 px-3 rounded-2xl font-bold text-xs sm:text-sm transition shadow-sm ${
              tab === t.id ? 'bg-royal text-white shadow-lg' : 'bg-white/80 text-ink hover:bg-white'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div key={tab} className="animate-fade-up">
        {tab === 'letter' && <LetterTab />}
        {tab === 'media' && <MediaTab onChange={loadStats} />}
        {tab === 'feedback' && <FeedbackTab onChange={loadStats} />}
        {tab === 'logs' && <LogsTab onChange={loadStats} />}
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { admin } = useAuth();

  useEffect(() => {
    document.title = 'Admin · Student Portal';
    return () => {
      document.title = 'Student Portal';
    };
  }, []);

  return (
    <div className="portal-bg relative overflow-x-hidden">
      <BackgroundOrbs />
      {admin ? <Dashboard /> : <AdminLogin />}
    </div>
  );
}
