import { Router } from 'express';
import mongoose from 'mongoose';
import Media from '../models/Media.js';
import cloudinary, {
  CLOUDINARY_FOLDER,
  buildDerivedUrls,
  isCloudinaryConfigured,
} from '../config/cloudinary.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
const TYPES = ['image', 'video'];
const isHttpUrl = (v) => typeof v === 'string' && /^https?:\/\/\S+$/i.test(v.trim());

// GET /api/media?type=image|video&page=1&limit=12   (student or admin)
router.get(
  '/',
  requireAuth(),
  asyncHandler(async (req, res) => {
    const filter = {};
    if (TYPES.includes(req.query.type)) filter.type = req.query.type;

    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 100);
    const total = await Media.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(Math.max(parseInt(req.query.page, 10) || 1, 1), totalPages);

    const items = await Media.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.json({ items, total, page, totalPages, limit });
  })
);

// GET /api/media/signature  (admin) - signed params for direct browser -> Cloudinary upload
router.get(
  '/signature',
  requireAuth('admin'),
  asyncHandler(async (req, res) => {
    if (!isCloudinaryConfigured()) {
      return res.status(503).json({ message: 'Cloudinary is not configured on the server.' });
    }
    const timestamp = Math.round(Date.now() / 1000);
    const paramsToSign = { timestamp, folder: CLOUDINARY_FOLDER };
    const signature = cloudinary.utils.api_sign_request(paramsToSign, process.env.CLOUDINARY_API_SECRET);

    res.json({
      timestamp,
      signature,
      folder: CLOUDINARY_FOLDER,
      apiKey: process.env.CLOUDINARY_API_KEY,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    });
  })
);

// POST /api/media  (admin)
//  a) After a Cloudinary upload: { title, type, publicId, duration? }
//  b) External link:            { title, type, url, posterUrl? }
router.post(
  '/',
  requireAuth('admin'),
  asyncHandler(async (req, res) => {
    const { publicId, url, type, posterUrl, duration } = req.body || {};
    const title = String(req.body?.title || '').trim().slice(0, 150);

    if (!TYPES.includes(type)) {
      return res.status(400).json({ message: 'Type must be "image" or "video".' });
    }

    let doc;
    if (publicId) {
      if (!isCloudinaryConfigured()) {
        return res.status(503).json({ message: 'Cloudinary is not configured on the server.' });
      }
      // Verify the asset really exists on Cloudinary and read its real details
      let resource;
      try {
        resource = await cloudinary.api.resource(publicId, { resource_type: type });
      } catch {
        return res.status(400).json({ message: 'Uploaded file was not found on Cloudinary.' });
      }

      doc = await Media.create({
        type,
        title: title || resource.original_filename || resource.public_id.split('/').pop() || 'Untitled',
        url: resource.secure_url,
        publicId: resource.public_id,
        source: 'cloudinary',
        sizeBytes: resource.bytes,
        width: resource.width,
        height: resource.height,
        duration: resource.duration ?? (Number(duration) || undefined),
        ...buildDerivedUrls(resource.public_id, type),
      });
    } else if (url) {
      if (!isHttpUrl(url)) return res.status(400).json({ message: 'Please enter a valid http(s) URL.' });
      doc = await Media.create({
        type,
        title: title || 'Untitled',
        url: url.trim(),
        source: 'url',
        thumbUrl: type === 'image' ? url.trim() : isHttpUrl(posterUrl) ? posterUrl.trim() : undefined,
        posterUrl: type === 'video' && isHttpUrl(posterUrl) ? posterUrl.trim() : undefined,
      });
    } else {
      return res.status(400).json({ message: 'Either an uploaded file or a URL is required.' });
    }

    res.status(201).json(doc);
  })
);

// PATCH /api/media/:id  (admin) - rename caption
router.patch(
  '/:id',
  requireAuth('admin'),
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id.' });
    const title = String(req.body?.title || '').trim().slice(0, 150);
    if (!title) return res.status(400).json({ message: 'Title cannot be empty.' });

    const doc = await Media.findByIdAndUpdate(req.params.id, { title }, { new: true }).lean();
    if (!doc) return res.status(404).json({ message: 'Media not found.' });
    res.json(doc);
  })
);

// DELETE /api/media/:id  (admin) - removes from DB AND Cloudinary
router.delete(
  '/:id',
  requireAuth('admin'),
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id.' });
    const doc = await Media.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Media not found.' });

    if (doc.publicId && isCloudinaryConfigured()) {
      try {
        await cloudinary.uploader.destroy(doc.publicId, { resource_type: doc.type, invalidate: true });
      } catch (err) {
        console.warn(`Cloudinary delete failed for ${doc.publicId}:`, err?.message);
      }
    }
    await doc.deleteOne();
    res.json({ ok: true });
  })
);

export default router;
