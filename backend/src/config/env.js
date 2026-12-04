const REQUIRED = ['MONGODB_URI', 'JWT_SECRET', 'STUDENT_PASSWORD', 'ADMIN_PASSWORD'];
const CLOUDINARY_KEYS = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'];

export function checkEnv() {
  const missing = REQUIRED.filter((key) => !process.env[key]);
  if (missing.length) {
    console.error(`❌ Missing required environment variables: ${missing.join(', ')}`);
    console.error('   Copy backend/.env.example to backend/.env and fill the values.');
    process.exit(1);
  }

  const missingCloud = CLOUDINARY_KEYS.filter((key) => !process.env[key]);
  if (missingCloud.length) {
    console.warn(`⚠️  Cloudinary not configured (${missingCloud.join(', ')}). File uploads will be disabled.`);
  }

  if (process.env.JWT_SECRET.length < 16) {
    console.warn('⚠️  JWT_SECRET is short. Use a long random string in production.');
  }
}

export function allowedOrigins() {
  return (process.env.FRONTEND_URL || '')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);
}
