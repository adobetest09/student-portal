import { Router } from 'express';
import mongoose from 'mongoose';
import PortalMessage from '../models/PortalMessage.js';
import { ensureOriginal } from './content.routes.js';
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

// This portal has ONE student password and ONE student. Never share it with a class.
router.post('/reply', requireAuth('admin'), asyncHandler(async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!message || message.length > 20000) return res.status(400).json({ message: 'Enter 1 to 20,000 characters.' });
  const saved = await PortalMessage.create({ kind: 'reply', message, sentAt: new Date() });
  res.status(201).json({ id: saved._id });
}));

// Merge existing feedback, archived letters and the three original messages.
// Use the ObjectId as a tie-breaker when several entries share a timestamp.
const PAGE_SIZE = 40;
router.get('/chat', requireAuth('student', 'admin'), asyncHandler(async (req, res) => {
  let before = () => ({});
  let isEarlier = () => true;
  if (req.query.before !== undefined) {
    const match = /^(\d{1,13})-([a-f0-9]{24})$/.exec(String(req.query.before));
    if (!match) return res.status(400).json({ message: 'Invalid chat cursor.' });
    const time = new Date(Number(match[1]));
    before = (field) => ({ $or: [{ [field]: { $lt: time } }, { [field]: time, _id: { $lt: match[2] } }] });
    isEarlier = (item) => item.sentAt < time || (+item.sentAt === +time && String(item._id) < match[2]);
  }

  const [{ original }, feedback, letters] = await Promise.all([
    ensureOriginal(),
    Feedback.find(before('createdAt'), 'message createdAt')
      .sort({ createdAt: -1, _id: -1 }).limit(PAGE_SIZE + 1).lean(),
    PortalMessage.find({ kind: { $ne: 'original' }, ...before('sentAt') },
      'title message sentAt kind').sort({ sentAt: -1, _id: -1 }).limit(PAGE_SIZE + 1).lean(),
  ]);
  const initial = original?.parts?.length
    ? original.parts.map((part) => ({ ...part, kind: 'original', title: original.title }))
    : original ? [original] : [];
  const merged = [
    ...feedback.map(({ _id, message, createdAt }) => ({ _id, message, sentAt: createdAt, kind: 'feedback' })),
    ...letters, ...initial.filter(isEarlier),
  ].sort((a, b) => b.sentAt - a.sentAt || String(b._id).localeCompare(String(a._id)));
  const items = merged.slice(0, PAGE_SIZE).reverse();
  const next = merged.length > PAGE_SIZE ? items[0].sentAt.getTime() + '-' + items[0]._id : null;
  res.set('Cache-Control', 'private, no-store').json({ items, next });
}));

export default router;
