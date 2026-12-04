import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { pingServer } from '../../api/client.js';
import PasswordField from '../../components/PasswordField.jsx';
import Spinner from '../../components/Spinner.jsx';

export default function AdminLogin() {
  const { loginAdmin } = useAuth();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    pingServer();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) return setError('Please enter the admin password.');
    setLoading(true);
    setError('');
    try {
      await loginAdmin(password);
    } catch (err) {
      setError(err.message);
      setPassword('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md animate-fade-up">
        <div className="portal-card rounded-3xl p-7 sm:p-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center mx-auto mb-4 shadow-lg text-3xl">
            🛡️
          </div>
          <h1 className="text-2xl font-extrabold text-center text-ink">Admin Control Panel</h1>
          <p className="text-center text-slate-600 text-sm mt-1 mb-6">Enter the admin password to continue</p>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <PasswordField
              id="admin-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="Admin password"
              autoFocus
            />
            {error && <p className="text-red-600 text-xs font-semibold pl-1">⚠️ {error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="portal-btn w-full py-3.5 rounded-full text-white font-bold flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Spinner /> Verifying…
                </>
              ) : (
                'Access Dashboard'
              )}
            </button>
          </form>
        </div>
        <div className="text-center mt-4">
          <Link to="/" className="text-xs font-bold text-ink/80 hover:text-ink">
            ← Back to Student Portal
          </Link>
        </div>
      </div>
    </div>
  );
}
