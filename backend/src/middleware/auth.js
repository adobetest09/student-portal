import { verifyToken } from '../utils/auth.js';

/**
 * requireAuth()                 -> any logged-in user (student or admin)
 * requireAuth('admin')          -> admin only
 * requireAuth('student')        -> student only
 */
export const requireAuth =
  (...roles) =>
  (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Please log in first.' });

    try {
      const payload = verifyToken(token);
      if (roles.length && !roles.includes(payload.role)) {
        return res.status(403).json({ message: 'You do not have access to this.' });
      }
      req.user = payload;
      next();
    } catch {
      return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }
  };
