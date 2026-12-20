import { Router } from 'express';
import mongoose from 'mongoose';
import Content, { DEFAULT_CONTENT } from '../models/Content.js';
import PortalMessage from '../models/PortalMessage.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
const EDITABLE = Object.keys(DEFAULT_CONTENT);

// The former findOneAndUpdate on every GET also advanced updatedAt. Read without writing.
async function getContent() {
  const existing = await Content.findOne({ key: 'main' }).lean();
  if (existing) return existing;
  const now = new Date();
  return Content.findOneAndUpdate(
    { key: 'main' },
    { $setOnInsert: { key: 'main', ...DEFAULT_CONTENT, createdAt: now, updatedAt: now } },
    { upsert: true, new: true, timestamps: false }
  ).lean();
}

// Supplied posting times, in the same order as the original home letter (newest first).
const POSTED = ['18:10', '07:20', '03:31'].map((time) => new Date('2026-12-20T' + time + ':00+05:30'));
function partsFor(messages) {
  return messages.map((message, i) => ({
    _id: new mongoose.Types.ObjectId(), message: message.trim(), sentAt: POSTED[i],
  }));
}

// The previous release imported the Dec 20 letter. Never re-import a deleted entry
// or treat a later edit to the home letter as another chat message.
async function readOriginal() {
  const doc = await getContent();
  const original = await PortalMessage.findOne({ _id: doc._id, kind: 'original' }).lean();
  return { doc, original };
}

router.get('/', requireAuth(), asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') return res.json(await getContent());
  const { doc, original } = await readOriginal();
  res.json({ ...doc, original });
}));

// Manual correction for a letter with extra line breaks. Preserve every word and the source.
router.patch('/original-parts', requireAuth('admin'), asyncHandler(async (req, res) => {
  const { original } = await readOriginal();
  if (!original) return res.status(404).json({ message: 'No original letter found.' });
  if (original.parts?.length && original.parts.length !== 3) {
    return res.status(409).json({ message: 'Some original messages have been deleted. Their breaks cannot be changed.' });
  }
  const messages = req.body?.messages;
  const normalize = (text) => text.trim().replace(/\s+/g, ' ');
  if (!Array.isArray(messages) || messages.length !== 3 ||
      messages.some((text) => typeof text !== 'string' || !text.trim() || text.length > 20000) ||
      normalize(messages.join(' ')) !== normalize(original.message)) {
    return res.status(400).json({ message: 'Keep the original words in order. Divide them into three non-empty messages.' });
  }
  const updated = await PortalMessage.findOneAndUpdate(
    { _id: original._id, kind: 'original', message: original.message },
    { $set: { parts: partsFor(messages) } }, { new: true, runValidators: true }
  ).lean();
  if (!updated) return res.status(409).json({ message: 'The archive changed. Reopen this tab.' });
  res.json(updated);
}));

router.put('/', requireAuth('admin'), asyncHandler(async (req, res) => {
  const update = {};
  for (const field of EDITABLE) {
    if (typeof req.body?.[field] === 'string') update[field] = req.body[field];
  }
  if (!Object.keys(update).length) return res.status(400).json({ message: 'Nothing to update.' });
  if (update.letterTitle !== undefined && !update.letterTitle.trim()) {
    return res.status(400).json({ message: 'Letter heading cannot be empty.' });
  }

  const { doc, original } = await readOriginal();
  // Compare the timestamp and update the home content in one atomic operation.
  // A save here must never insert a record into the chat collection.
  const filter = { _id: doc._id };
  if (req.body.expectedUpdatedAt) {
    if (req.body.expectedUpdatedAt !== doc.updatedAt?.toISOString()) {
      return res.status(409).json({ message: 'This letter changed elsewhere. Copy your edits and reopen this tab.' });
    }
    filter.updatedAt = doc.updatedAt;
  }
  const saved = await Content.findOneAndUpdate(filter, { $set: update }, {
    new: true, runValidators: true,
  }).lean();
  if (!saved) return res.status(409).json({ message: 'This letter changed elsewhere. Reopen this tab.' });
  res.json({ ...saved, original });
}));

export default router;
