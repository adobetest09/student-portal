import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import LoginLog from '../models/LoginLog.js';
import { safeEqual, signToken } from '../utils/auth.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

// Max 10 login attempts per 15 minutes per IP (stops password guessing)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again after 15 minutes.' },
});

function clientInfo(req) {
  return {
    ip: req.ip,
    userAgent: (req.get('user-agent') || '').slice(0, 250),
  };
}

// POST /api/auth/student  { name?, password }
router.post(
  '/student',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const name = String(req.body?.name || '').trim().slice(0, 60) || 'Student';
    const password = String(req.body?.password || '').trim();

    if (!password) return res.status(400).json({ message: 'Password is required.' });

    const ok = safeEqual(password, process.env.STUDENT_PASSWORD.trim());
    await LoginLog.create({ name, role: 'student', success: ok, ...clientInfo(req) });

    if (!ok) return res.status(401).json({ message: 'Incorrect password. Please try again.' });

    const token = signToken({ role: 'student', name }, '8h');
    res.json({ token, user: { name, role: 'student' } });
  })
);

// POST /api/auth/admin  { password }
router.post(
  '/admin',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const password = String(req.body?.password || '');
    if (!password) return res.status(400).json({ message: 'Password is required.' });

    const ok = safeEqual(password, process.env.ADMIN_PASSWORD);
    if (!ok) {
      await LoginLog.create({ name: 'Admin', role: 'admin', success: false, ...clientInfo(req) });
      return res.status(401).json({ message: 'Incorrect admin password.' });
    }

    const token = signToken({ role: 'admin', name: 'Admin' }, '4h');
    res.json({ token, user: { name: 'Admin', role: 'admin' } });
  })
);

// GET /api/auth/me
router.get('/me', requireAuth(), (req, res) => {
  res.json({ user: { name: req.user.name, role: req.user.role } });
});

export default router;
