import app from './app.js';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

dotenv.config();

const PORT = process.env.PORT || 5006;

connectDB().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Notification Service listening on port ${PORT}`);
  });
}).catch((err) => {
  console.error('Failed to start notification service:', err);
});
