import { Router } from 'express';
import mongoose from 'mongoose';
import Feedback from '../models/Feedback.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

// POST /api/feedback  (student)
router.post(
  '/',
  requireAuth('student'),
  asyncHandler(async (req, res) => {
    const message = String(req.body?.message || '').trim();
    if (!message) return res.status(400).json({ message: 'Feedback cannot be empty.' });
    if (message.length > 2000) return res.status(400).json({ message: 'Feedback is too long (max 2000 characters).' });

    const doc = await Feedback.create({ studentName: req.user.name || 'Student', message });
    res.status(201).json(doc);
  })
);

// GET /api/feedback  (admin)
router.get(
  '/',
  requireAuth('admin'),
  asyncHandler(async (req, res) => {
    const items = await Feedback.find().sort({ createdAt: -1 }).limit(500).lean();
    res.json({ items, total: await Feedback.countDocuments() });
  })
);

// DELETE /api/feedback/:id  (admin)
router.delete(
  '/:id',
  requireAuth('admin'),
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id.' });
    const doc = await Feedback.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Feedback not found.' });
    res.json({ ok: true });
  })
);

// DELETE /api/feedback  (admin) - clear all
router.delete(
  '/',
  requireAuth('admin'),
  asyncHandler(async (req, res) => {
    const { deletedCount } = await Feedback.deleteMany({});
    res.json({ ok: true, deletedCount });
  })
);

export default router;
