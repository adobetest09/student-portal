import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { allowedOrigins } from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import contentRoutes from './routes/content.routes.js';
import mediaRoutes from './routes/media.routes.js';
import feedbackRoutes from './routes/feedback.routes.js';
import logsRoutes from './routes/logs.routes.js';
import statsRoutes from './routes/stats.routes.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1); // Render runs behind a proxy (needed for real IPs + rate limit)

  app.use(helmet());

  const origins = allowedOrigins();
  app.use(
    cors({
      origin(origin, callback) {
        // allow server-to-server / curl (no origin) and listed frontends
        if (!origin || origins.includes(origin)) return callback(null, true);
        const err = new Error(`Origin ${origin} is not allowed by CORS`);
        err.status = 403;
        return callback(err);
      },
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'tiny' : 'dev'));

  app.get('/', (req, res) => res.json({ name: 'Student Portal API', status: 'ok' }));
  app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

  app.use('/api/auth', authRoutes);
  app.use('/api/content', contentRoutes);
  app.use('/api/media', mediaRoutes);
  app.use('/api/feedback', feedbackRoutes);
  app.use('/api/logs', logsRoutes);
  app.use('/api/stats', statsRoutes);

  app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    let status = err.status || 500;
    if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;
    if (status >= 500) console.error(err);
    res.status(status).json({ message: status >= 500 ? 'Something went wrong on the server.' : err.message });
  });

  return app;
}
