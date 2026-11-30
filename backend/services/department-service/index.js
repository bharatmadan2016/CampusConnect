import app from './app.js';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

dotenv.config({ path: './backend/services/department-service/.env' });

const PORT = process.env.PORT || 5004;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Department Service listening on port ${PORT}`);
  });
});
