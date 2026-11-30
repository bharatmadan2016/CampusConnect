import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import issueRoutes from './routes/issue.js';

dotenv.config({ path: './backend/services/issue-service/.env' });

const app = express();
app.use(cors());
app.use(express.json());
app.use('/issues', issueRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal Server Error' });
});

export default app;
