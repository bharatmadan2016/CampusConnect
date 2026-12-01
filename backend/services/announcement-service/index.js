import app from './app.js';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

dotenv.config();

const PORT = process.env.PORT || 5005;

connectDB().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Announcement Service listening on port ${PORT}`);
  });
});
