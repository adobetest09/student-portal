import { Router } from 'express';
import Media from '../models/Media.js';
import Feedback from '../models/Feedback.js';
import LoginLog from '../models/LoginLog.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

// GET /api/stats  (admin) - numbers for the dashboard cards
router.get(
  '/',
  requireAuth('admin'),
  asyncHandler(async (req, res) => {
    const [images, videos, feedback, logins, failedLogins] = await Promise.all([
      Media.countDocuments({ type: 'image' }),
      Media.countDocuments({ type: 'video' }),
      Feedback.countDocuments(),
      LoginLog.countDocuments({ role: 'student', success: true }),
      LoginLog.countDocuments({ success: false }),
    ]);
    res.json({ images, videos, feedback, logins, failedLogins });
  })
);

export default router;
