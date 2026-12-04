import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { pingServer } from '../api/client.js';
import Navbar from '../components/Navbar.jsx';
import AnimatedFlowers from '../components/AnimatedFlowers.jsx';
import BackgroundOrbs from '../components/BackgroundOrbs.jsx';
import PasswordField from '../components/PasswordField.jsx';
import Spinner from '../components/Spinner.jsx';
import { LoginIllustration } from '../components/Illustrations.jsx';

export default function LoginPage() {
  const { loginStudent } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);

  // Wake the backend early (Render free tier sleeps when idle)
  useEffect(() => {
    pingServer();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Please enter your password to continue.');
      return;
    }
    setLoading(true);
    setError('');
    const slowTimer = setTimeout(() => setSlow(true), 4000);
    try {
      await loginStudent(name.trim(), password);
      const from = location.state?.from?.pathname;
      navigate(from && from !== '/' ? from : '/home', { replace: true });
    } catch (err) {
      setError(err.message);
      setPassword('');
    } finally {
      clearTimeout(slowTimer);
      setLoading(false);
      setSlow(false);
    }
  };

  return (
    <div className="portal-bg relative flex flex-col overflow-x-hidden">
      <BackgroundOrbs />
      <Navbar />
      <main className="relative z-10 flex-1 flex flex-col">
        <div className="max-w-md w-full mx-auto px-5 pt-6 pb-4 flex flex-col items-center stagger">
          <div className="relative w-64 h-44 mb-1 animate-float">
            <LoginIllustration className="w-full h-full drop-shadow-xl" />
          </div>

          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">Welcome Back!</h1>
            <p className="text-indigo-900 text-sm sm:text-base font-medium mt-1">
              Log in to enter in the website
            </p>
          </div>

          <div className="flex items-center gap-3 w-48 my-4">
            <div className="h-[2px] flex-1 bg-indigo-400/50 rounded-full" />
            <svg className="w-5 h-5 text-indigo-900" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3z" />
            </svg>
            <div className="h-[2px] flex-1 bg-indigo-400/50 rounded-full" />
          </div>

          <form onSubmit={handleSubmit} className="portal-card w-full rounded-3xl p-6 sm:p-7 space-y-4" noValidate>
            <div>
              <label htmlFor="name" className="block text-xs font-bold text-indigo-900/80 mb-1.5 pl-1">
                Your Name <span className="font-medium text-slate-500">(optional)</span>
              </label>
              <div className="relative">
                <svg
                  className="w-5 h-5 text-indigo-700 absolute left-4 top-1/2 -translate-y-1/2"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 12c2.7 0 5-2.3 5-5s-2.3-5-5-5-5 2.3-5 5 2.3 5 5 5zm0 2c-3.3 0-10 1.7-10 5v3h20v-3c0-3.3-6.7-5-10-5z" />
                </svg>
                <input
                  id="name"
                  type="text"
                  value={name}
                  maxLength={60}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Tumhara Naam"
                  autoComplete="off"
                  className="portal-input pl-12 pr-4 py-3.5"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-bold text-indigo-900/80 mb-1.5 pl-1">
                Password <span className="text-red-500">*</span>
              </label>
              <PasswordField
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter your password"
              />
              {error && <p className="text-red-600 text-xs font-semibold mt-2 pl-1 animate-fade-up">⚠️ {error}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="portal-btn w-full py-3.5 rounded-full text-white font-bold text-lg flex items-center justify-center gap-3 mt-2"
            >
              {loading ? (
                <>
                  <Spinner /> <span>Checking…</span>
                </>
              ) : (
                <>
                  <span>Login</span>
                  <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-sm">→</span>
                </>
              )}
            </button>

            {slow && (
              <p className="text-center text-xs text-indigo-900/80 font-medium animate-fade-up">
                ☕ Server is waking up, this can take up to a minute the first time…
              </p>
            )}
          </form>

          <p className="mt-4 text-[11px] text-indigo-950/70 font-medium text-center">
            🔒 For your privacy you'll need to enter the password every time you open the portal.
          </p>
        </div>
      </main>
      <AnimatedFlowers />
    </div>
  );
}
