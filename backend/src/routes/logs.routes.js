import { Router } from 'express';
import mongoose from 'mongoose';
import LoginLog from '../models/LoginLog.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(requireAuth('admin'));

// GET /api/logs?status=success|failed
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.status === 'success') filter.success = true;
    if (req.query.status === 'failed') filter.success = false;
    const items = await LoginLog.find(filter).sort({ createdAt: -1 }).limit(500).lean();
    res.json({ items, total: await LoginLog.countDocuments(filter) });
  })
);

// DELETE /api/logs/:id
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id.' });
    await LoginLog.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  })
);

// DELETE /api/logs  - clear all
router.delete(
  '/',
  asyncHandler(async (req, res) => {
    const { deletedCount } = await LoginLog.deleteMany({});
    res.json({ ok: true, deletedCount });
  })
);

export default router;
