import app from './app.js';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

dotenv.config({ path: './backend/services/announcement-service/.env' });

const PORT = process.env.PORT || 5005;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Announcement Service listening on port ${PORT}`);
  });
});
