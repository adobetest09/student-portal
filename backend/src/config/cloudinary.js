import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export const CLOUDINARY_FOLDER = process.env.CLOUDINARY_FOLDER || 'student-portal';

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

/** Builds optimized thumbnail / poster URLs for a Cloudinary asset. */
export function buildDerivedUrls(publicId, type) {
  if (type === 'video') {
    const posterUrl = cloudinary.url(publicId, {
      resource_type: 'video',
      format: 'jpg',
      secure: true,
      transformation: [{ start_offset: '1', width: 900, crop: 'limit', quality: 'auto' }],
    });
    return { posterUrl, thumbUrl: posterUrl };
  }
  const thumbUrl = cloudinary.url(publicId, {
    resource_type: 'image',
    secure: true,
    transformation: [{ width: 800, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
  });
  return { thumbUrl };
}

export default cloudinary;
