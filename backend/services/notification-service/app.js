import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import notificationRoutes from './routes/notification.js';

dotenv.config({ path: './backend/services/notification-service/.env' });

const app = express();
app.use(cors());
app.use(express.json());
app.use('/notifications', notificationRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal Server Error' });
});

export default app;
