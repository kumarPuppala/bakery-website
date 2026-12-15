import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const { createApp, ANGULAR_DIST_PATH } = await import('./app.js');

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || '';
const weakJwtSecret =
  JWT_SECRET.length < 32 || /^(replace|change|your[-_]?|example|secret)/i.test(JWT_SECRET);

if (weakJwtSecret) {
  if (process.env.NODE_ENV === 'production') {
    console.error(
      '❌ JWT_SECRET must be a random value of at least 32 characters in production.'
    );
    console.error('   Generate one with: openssl rand -hex 32');
    process.exit(1);
  }
  console.warn(
    '⚠️  JWT_SECRET is missing or weak. Generate a long random value before deploying.'
  );
}

async function start() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ MongoDB connected successfully');

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log(`📱 Frontend served from: ${ANGULAR_DIST_PATH}`);
  });

  async function shutdown(signal) {
    console.log(`\n${signal} received — shutting down.`);
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});
