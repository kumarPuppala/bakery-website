import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import menuRoutes from './routes/menu.js';
import orderRoutes from './routes/orders.js';
import contactRoutes from './routes/contact.js';
import { errorHandler, notFound } from './middleware/error.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ANGULAR_DIST_PATH = path.join(
  __dirname,
  '../bakery_website-angular-main/dist/bakery-frontend/browser'
);

export function createApp() {
  const app = express();

  // Security headers. CSP allows the Google Fonts stylesheet, remote menu
  // images, and Angular's runtime style injection while blocking third-party
  // scripts and framing.
  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: false,
        directives: {
          'default-src': ["'self'"],
          'base-uri': ["'self'"],
          'font-src': ["'self'", 'https://fonts.gstatic.com', 'data:'],
          'form-action': ["'self'"],
          'frame-ancestors': ["'none'"],
          'img-src': ["'self'", 'data:', 'https:'],
          'object-src': ["'none'"],
          'script-src': ["'self'"],
          'script-src-attr': ["'none'"],
          'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          'style-src-attr': ["'unsafe-inline'"],
          'connect-src': ["'self'"],
        },
      },
      crossOriginResourcePolicy: false,
    })
  );

  const allowedOrigins = (
    process.env.CORS_ORIGINS || 'http://localhost:4200,http://localhost:3000'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  // Brute-force protection for auth endpoints
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: 'Too many attempts. Please try again in a few minutes.' },
  });

  // Serve the Angular build when it exists (development uses ng serve instead).
  const hasFrontendBuild = fs.existsSync(path.join(ANGULAR_DIST_PATH, 'index.html'));
  if (hasFrontendBuild) {
    app.use(express.static(ANGULAR_DIST_PATH));
  }

  app.get('/api/health', (req, res) => {
    res.json({ status: 'Backend is running!' });
  });

  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth/register', authLimiter);
  app.use('/api/auth', authRoutes);
  app.use('/api/menu', menuRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/contact', contactRoutes);

  // Unknown API routes return JSON, never the SPA shell.
  app.use('/api', notFound);

  if (hasFrontendBuild) {
    app.get('*', (req, res) => {
      res.sendFile(path.join(ANGULAR_DIST_PATH, 'index.html'));
    });
  }

  app.use((req, res) => {
    res.status(404).json({ message: 'Not found' });
  });

  app.use(errorHandler);

  return app;
}

export default createApp;
