import { Router } from 'express';
import Content from '../models/Content.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
const EDITABLE = ['letterTitle', 'letterBody', 'gallerySubtitle', 'videoSubtitle', 'homeMotto', 'galleryMotto'];

async function getOrCreateContent() {
  return Content.findOneAndUpdate(
    { key: 'main' },
    { $setOnInsert: { key: 'main' } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).lean();
}

// GET /api/content  (student or admin)
router.get(
  '/',
  requireAuth(),
  asyncHandler(async (req, res) => {
    res.json(await getOrCreateContent());
  })
);

// PUT /api/content  (admin) - update letter, subtitles, mottos
router.put(
  '/',
  requireAuth('admin'),
  asyncHandler(async (req, res) => {
    const update = {};
    for (const field of EDITABLE) {
      if (typeof req.body?.[field] === 'string') update[field] = req.body[field];
    }
    if (!Object.keys(update).length) {
      return res.status(400).json({ message: 'Nothing to update.' });
    }
    if (update.letterTitle !== undefined && !update.letterTitle.trim()) {
      return res.status(400).json({ message: 'Letter heading cannot be empty.' });
    }

    const doc = await Content.findOneAndUpdate(
      { key: 'main' },
      { $set: update },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();
    res.json(doc);
  })
);

export default router;
