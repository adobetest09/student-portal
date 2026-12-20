import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { api } from '../api/client.js';

/**
 * IMPORTANT: Login tokens are kept ONLY in React memory (no localStorage,
 * no sessionStorage, no cookies). So a page refresh, a new tab, or opening
 * the site again ALWAYS asks for the password again.
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [student, setStudent] = useState(null); // { name, token }
  const [admin, setAdmin] = useState(null); // { token }

  const loginStudent = useCallback(async (name, password) => {
    const data = await api('/auth/student', { method: 'POST', body: { name, password } });
    setStudent({ name: data.user.name, token: data.token, welcomeUntil: Date.now() + 2100 });
  }, []);

  const loginAdmin = useCallback(async (password) => {
    const data = await api('/auth/admin', { method: 'POST', body: { password } });
    setAdmin({ token: data.token });
  }, []);

  const logoutStudent = useCallback(() => setStudent(null), []);
  const logoutAdmin = useCallback(() => setAdmin(null), []);

  const studentToken = student?.token;
  const adminToken = admin?.token;

  const studentApi = useCallback(
    async (path, opts = {}) => {
      try {
        return await api(path, { ...opts, token: studentToken });
      } catch (err) {
        if (err.status === 401) setStudent(null);
        throw err;
      }
    },
    [studentToken]
  );

  const adminApi = useCallback(
    async (path, opts = {}) => {
      try {
        return await api(path, { ...opts, token: adminToken });
      } catch (err) {
        if (err.status === 401) setAdmin(null);
        throw err;
      }
    },
    [adminToken]
  );

  const value = useMemo(
    () => ({ student, admin, loginStudent, loginAdmin, logoutStudent, logoutAdmin, studentApi, adminApi }),
    [student, admin, loginStudent, loginAdmin, logoutStudent, logoutAdmin, studentApi, adminApi]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
