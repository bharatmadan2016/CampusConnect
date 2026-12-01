import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import notificationRoutes from './routes/notification.js';

dotenv.config();

const app = express();
app.use(express.json());
app.get('/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable' });
});
app.use('/notifications', notificationRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal Server Error' });
});

export default app;
