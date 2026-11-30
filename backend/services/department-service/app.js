import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import departmentRoutes from './routes/department.js';

dotenv.config({ path: './backend/services/department-service/.env' });

const app = express();
app.use(cors());
app.use(express.json());
app.use('/departments', departmentRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal Server Error' });
});

export default app;
