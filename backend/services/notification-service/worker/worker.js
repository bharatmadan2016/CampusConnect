import { Worker } from 'bullmq';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Notification from '../models/notification.js';

dotenv.config();

const redisUrl = process.env.REDIS_URL || 'redis://redis:6379';

// Parse Redis URL or host/port
let redisConnection = { host: 'redis', port: 6379 };
try {
  const parsed = new URL(redisUrl);
  redisConnection = {
    host: parsed.hostname || 'redis',
    port: Number(parsed.port) || 6379,
  };
} catch {
  // fallback default
}

console.log('Worker initializing with Redis connection:', redisConnection);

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

// Connect to MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://mongo:27017/campus_notifications';
mongoose
  .connect(mongoUri, { dbName: 'campus_notifications' })
  .then(() => {
    console.log('[Notification Worker] Connected to MongoDB');
  })
  .catch((err) => {
    console.error('[Notification Worker] MongoDB connection error:', err);
  });
