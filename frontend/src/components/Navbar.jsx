import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { GradCapIcon } from './Illustrations.jsx';

const LINKS = [
  { to: '/home', label: 'Home', icon: '🏠' },
  { to: '/gallery/images', label: 'Images', icon: '🖼️' },
  { to: '/gallery/videos', label: 'Videos', icon: '🎬' },
];

export default function Navbar() {
  const { student, logoutStudent } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  const logout = () => {
    logoutStudent();
    navigate('/', { replace: true });
  };

  const initial = (student?.name || 'S').trim().charAt(0).toUpperCase();

  return (
    <header className="navbar-gradient text-white sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link to={student ? '/home' : '/'} className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center border border-white/25">
            <GradCapIcon />
          </div>
          <span className="font-extrabold text-lg tracking-tight">Student Portal</span>
        </Link>

        {student && (
          <nav className="hidden md:flex items-center gap-1 bg-white/10 rounded-full p-1 border border-white/15">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `px-4 py-1.5 rounded-full text-sm font-semibold transition ${
                    isActive ? 'bg-white text-royal shadow' : 'text-white/85 hover:bg-white/10'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        )}

        {student && (
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 bg-white/15 pl-1 pr-3 py-1 rounded-full text-xs font-semibold border border-white/20">
              <span className="w-7 h-7 rounded-full bg-gradient-to-br from-pink-200 to-indigo-200 text-royal flex items-center justify-center font-extrabold text-sm">
                {initial}
              </span>
              <span className="max-w-[120px] truncate">{student.name}</span>
            </div>
            <button
              onClick={logout}
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/10 hover:bg-red-500/30 border border-white/20 transition"
            >
              Logout
            </button>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-label="Menu"
              aria-expanded={open}
              className="md:hidden w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition border border-white/20"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                {open ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        )}
      </div>

      {student && open && (
        <div className="md:hidden animate-fade-up bg-[#26166c]/95 border-t border-white/15 px-4 py-3 space-y-1.5">
          <div className="text-xs text-indigo-200 pb-2 border-b border-white/10">
            Signed in as <strong className="text-white">{student.name}</strong>
          </div>
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-xl text-sm font-semibold ${isActive ? 'bg-white/15' : 'hover:bg-white/10'}`
              }
            >
              {l.icon} {l.label}
            </NavLink>
          ))}
          <button
            onClick={logout}
            className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-red-500/20 text-red-200 text-sm font-semibold"
          >
            🚪 Logout
          </button>
        </div>
      )}
    </header>
  );
}
