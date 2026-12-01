import { Worker } from 'bullmq';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Notification from '../models/notification.js';

dotenv.config();

const redisUrl = process.env.REDIS_URL || 'redis://redis:6379';
const parsedRedisUrl = new URL(redisUrl);
if (!['redis:', 'rediss:'].includes(parsedRedisUrl.protocol)) {
  throw new Error('REDIS_URL must use the redis:// or rediss:// protocol');
}
const redisConnection = {
  host: parsedRedisUrl.hostname,
  port: Number(parsedRedisUrl.port) || 6379,
  ...(parsedRedisUrl.username && { username: decodeURIComponent(parsedRedisUrl.username) }),
  ...(parsedRedisUrl.password && { password: decodeURIComponent(parsedRedisUrl.password) }),
  ...(parsedRedisUrl.protocol === 'rediss:' && { tls: {} }),
};

const startWorker = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required');
  }

  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'campus_notifications' });
  console.log('[Notification Worker] Connected to MongoDB');
  console.log('Worker initializing with Redis connection:', {
    host: redisConnection.host,
    port: redisConnection.port,
  });

  const worker = new Worker(
    'notifications',
    async (job) => {
      try {
        const { type, payload } = job.data || {};
        const userId = payload?.studentId || payload?.userId;
        if (!userId) {
          console.warn('Job received without valid userId:', job.data);
          return;
        }
        const notif = new Notification({
          userId,
          type: type || job.name,
          data: payload,
        });
        await notif.save();
        console.log(`[Notification Worker] Created notification for user ${userId}, event: ${type}`);
      } catch (err) {
        console.error('[Notification Worker] Error saving notification:', err);
        throw err;
      }
    },
    { connection: redisConnection }
  );

  worker.on('completed', (job) => {
    console.log(`[Notification Worker] Job ${job.id} completed`);
  });

  worker.on('failed', (job, err) => {
    console.error(`[Notification Worker] Job ${job?.id} failed:`, err);
  });

  worker.on('error', (err) => {
    console.error('[Notification Worker] Worker error:', err);
  });

  const shutdown = async () => {
    await worker.close();
    await mongoose.disconnect();
  };
  process.once('SIGTERM', () => {
    shutdown().catch((err) => {
      console.error('[Notification Worker] Shutdown failed:', err);
      process.exitCode = 1;
    });
  });
  process.once('SIGINT', () => {
    shutdown().catch((err) => {
      console.error('[Notification Worker] Shutdown failed:', err);
      process.exitCode = 1;
    });
  });
};

startWorker().catch((err) => {
  console.error('[Notification Worker] Startup failed:', err);
  process.exit(1);
});
