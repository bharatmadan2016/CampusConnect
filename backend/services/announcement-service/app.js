import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import announcementRoutes from './routes/announcement.js';

dotenv.config();

const app = express();
app.use(express.json());
app.get('/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable' });
});
app.use('/announcements', announcementRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal Server Error' });
});

export default app;
