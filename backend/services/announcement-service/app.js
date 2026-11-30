import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import announcementRoutes from './routes/announcement.js';

dotenv.config({ path: './backend/services/announcement-service/.env' });

const app = express();
app.use(cors());
app.use(express.json());
app.use('/announcements', announcementRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal Server Error' });
});

export default app;
