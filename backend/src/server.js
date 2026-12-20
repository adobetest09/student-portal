import 'dotenv/config';
import { checkEnv, allowedOrigins } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';

checkEnv();
if (!process.env.RESEND_API_KEY?.trim() || !process.env.PORTAL_ALERT_TO?.trim()) {
  console.warn('Portal email alerts are off. Set RESEND_API_KEY and PORTAL_ALERT_TO on Render.');
}

const PORT = process.env.PORT || 5000;
const app = createApp();

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 API running on port ${PORT}`);
      console.log(`   Allowed frontend origins: ${allowedOrigins().join(', ') || '(none set!)'}`);
    });
  })
  .catch((err) => {
    console.error('❌ Could not connect to MongoDB:', err.message);
    process.exit(1);
  });
