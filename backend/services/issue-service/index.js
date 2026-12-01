import app from './app.js';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

dotenv.config();

const PORT = process.env.PORT || 5003;

connectDB().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Issue Service listening on port ${PORT}`);
  });
});
