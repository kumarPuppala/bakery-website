import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const { createApp, ANGULAR_DIST_PATH } = await import('./app.js');

const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
  console.warn('⚠️  JWT_SECRET is not set. Authentication endpoints will fail until it is configured.');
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
