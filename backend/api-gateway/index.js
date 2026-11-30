import app from './app.js';
import dotenv from 'dotenv';

dotenv.config({ path: './backend/api-gateway/.env' });

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`API Gateway listening on port ${PORT}`);
});
