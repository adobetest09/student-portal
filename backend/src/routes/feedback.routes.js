import { Router } from 'express';
import mongoose from 'mongoose';
import Media from '../models/Media.js';
import Content from '../models/Content.js';
import PortalMessage from '../models/PortalMessage.js';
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

// One student account. Enforce the two-message limit here, regardless of client parameters.
router.get('/recent', requireAuth('student'), asyncHandler(async (req, res) => {
  const [items, replies, imageCount] = await Promise.all([
    Feedback.find({}, 'message createdAt').sort({ createdAt: -1, _id: -1 }).limit(2).lean(),
    // Only explicit chat replies, never home-letter versions or the original import.
    PortalMessage.find({ kind: 'reply' }, 'message sentAt -_id')
      .sort({ sentAt: -1, _id: -1 }).limit(2).lean(),
    Media.countDocuments({ type: 'image' }),
  ]);
  // Keep the single-reply field for older tabs during the Render/Vercel rollout.
  res.set('Cache-Control', 'private, no-store').json({
    items, replies, imageCount, reply: replies[0] || null,
  });
}));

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
  const id = await mongoose.connection.transaction(async (session) => {
    const [saved] = await PortalMessage.create([{ kind: 'reply', message, sentAt: new Date() }], { session });
    const result = await Content.updateOne({ key: 'main' }, { $set: { latestReplyId: saved._id } },
      { session, timestamps: false });
    if (!result.matchedCount) {
      throw Object.assign(new Error('Open Message & Text once before sending a reply.'), { status: 409 });
    }
    return saved._id;
  });
  res.status(201).json({ id });
}));

// Only the admin can delete teacher messages. Feedback uses the existing admin
// DELETE /:id route. A chat deletion never changes the current home letter.
router.delete('/chat/:kind/:id', requireAuth('admin'), asyncHandler(async (req, res) => {
  const { kind, id } = req.params;
  if (!['reply', 'letter', 'original'].includes(kind) || !mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ message: 'Invalid chat entry.' });
  }
  const missing = () => res.status(404).json({ message: 'Message no longer available. Refresh the chat.' });
  if (kind !== 'original') {
    const removed = await mongoose.connection.transaction(async (session) => {
      const entry = await PortalMessage.findOneAndDelete({ _id: id, kind }, { session });
      if (entry && kind === 'reply') {
        await Content.updateOne({ key: 'main', latestReplyId: entry._id },
          { $unset: { latestReplyId: 1 } }, { session, timestamps: false });
      }
      return entry;
    });
    if (!removed) return missing();
    return res.json({ ok: true });
  }

  // Entries imported in the previous version can be separate parts of one
  // document. Remove exactly the selected part, including its archived text.
  const original = await PortalMessage.findOne({
    kind, $or: [{ _id: id }, { 'parts._id': id }],
  }).lean();
  if (!original) return missing();
  const parts = original.parts || [];
  const filter = { _id: original._id, kind };
  if (parts.length) {
    if (!parts.some((part) => String(part._id) === id)) return missing();
    // Reject stale requests after a re-split or a concurrent deletion.
    filter['parts._id'] = id;
    filter.parts = { $size: parts.length };
  } else {
    filter['parts.0'] = { $exists: false };
  }
  const remaining = parts.filter((part) => String(part._id) !== id);
  const changed = remaining.length
    ? await PortalMessage.findOneAndUpdate(filter, { $set: {
        parts: remaining,
        message: remaining.map((part) => part.message).join('\n\n'),
        sentAt: remaining[0].sentAt,
      } })
    : await PortalMessage.findOneAndDelete(filter);
  if (!changed) return res.status(409).json({ message: 'The chat changed. Refresh and try again.' });
  res.json({ ok: true });
}));

// Merge existing feedback, archived letters and the three original messages.
// Use the ObjectId as a tie-breaker when several entries share a timestamp.
const PAGE_SIZE = 40;
router.get('/chat', requireAuth('admin'), asyncHandler(async (req, res) => {
  let before = () => ({});
  let isEarlier = () => true;
  if (req.query.before !== undefined) {
    const match = /^(\d{1,13})-([a-f0-9]{24})$/.exec(String(req.query.before));
    if (!match) return res.status(400).json({ message: 'Invalid chat cursor.' });
    const time = new Date(Number(match[1]));
    before = (field) => ({ $or: [{ [field]: { $lt: time } }, { [field]: time, _id: { $lt: match[2] } }] });
    isEarlier = (item) => item.sentAt < time || (+item.sentAt === +time && String(item._id) < match[2]);
  }

  const [original, feedback, letters] = await Promise.all([
    PortalMessage.findOne({ kind: 'original' }).lean(),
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
