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

function splitOriginal(text) {
  const clean = text.trim().replace(/\r\n?/g, '\n');
  const paragraphs = clean.split(/\n[ \t]*\n(?:[ \t]*\n)*/).filter((line) => line.trim());
  const lines = clean.split('\n').filter((line) => line.trim());
  if (paragraphs.length === 3) return partsFor(paragraphs);
  if (lines.length === 3) return partsFor(lines);
  // Never guess which paragraphs belong together. Admin can mark the breaks.
  return undefined;
}

// Reuse the original content ID as an immutable import key in a separate collection.
// This also runs before the first PUT, even if nobody has opened the chat yet.
export async function ensureOriginal() {
  const doc = await getContent();
  let original = await PortalMessage.findById(doc._id).lean();
  if (!original && doc.letterBody?.trim() && doc.letterBody !== DEFAULT_CONTENT.letterBody &&
      !(await PortalMessage.exists({ kind: 'letter' }))) {
    original = await PortalMessage.findOneAndUpdate(
      { _id: doc._id },
      { $setOnInsert: {
        kind: 'original', title: doc.letterTitle, message: doc.letterBody,
        sentAt: POSTED[0], parts: splitOriginal(doc.letterBody),
      } },
      { upsert: true, new: true }
    ).lean();
  }
  return { doc, original };
}

router.get('/', requireAuth(), asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') return res.json(await getContent());
  const { doc, original } = await ensureOriginal();
  res.json({ ...doc, original });
}));

// Manual correction for a letter with extra line breaks. Preserve every word and the source.
router.patch('/original-parts', requireAuth('admin'), asyncHandler(async (req, res) => {
  const { original } = await ensureOriginal();
  if (!original) return res.status(404).json({ message: 'No original letter found.' });
  const messages = req.body?.messages;
  const normalize = (text) => text.trim().replace(/\s+/g, ' ');
  if (!Array.isArray(messages) || messages.length !== 3 ||
      messages.some((text) => typeof text !== 'string' || !text.trim() || text.length > 20000) ||
      normalize(messages.join(' ')) !== normalize(original.message)) {
    return res.status(400).json({ message: 'Keep the original words in order. Divide them into three non-empty messages.' });
  }
  const updated = await PortalMessage.findByIdAndUpdate(original._id,
    { $set: { parts: partsFor(messages) } }, { new: true, runValidators: true }).lean();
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

  const { doc, original } = await ensureOriginal();
  // Atlas transaction keeps the home letter and chat entry together, including concurrent edits.
  const saved = await mongoose.connection.transaction(async (session) => {
    const current = await Content.findById(doc._id).session(session);
    if (req.body.expectedUpdatedAt && current.updatedAt?.toISOString() !== req.body.expectedUpdatedAt) {
      throw Object.assign(new Error('This letter changed elsewhere. Copy your edits, reopen the tab and try again.'), { status: 409 });
    }
    current.set(update);
    const publish = current.isModified('letterBody') || current.isModified('letterTitle');
    await current.save({ session });
    if (publish && current.letterBody?.trim()) {
      await PortalMessage.create([{
        kind: 'letter', title: current.letterTitle, message: current.letterBody,
        sentAt: current.updatedAt,
      }], { session });
    }
    return current.toObject();
  });
  res.json({ ...saved, original });
}));

export default router;
