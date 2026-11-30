import app from './app.js';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import User from './models/user.js';

dotenv.config({ path: './backend/services/auth-service/.env' });

const PORT = process.env.PORT || 5001;

const bootstrapAdmin = async () => {
  const name = process.env.ADMIN_BOOTSTRAP_NAME?.trim();
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  const configuredValues = [name, email, password];

  if (configuredValues.every((value) => !value)) {
    console.info('Admin bootstrap not configured; skipping');
    return;
  }

  if (await User.exists({ role: 'Admin' })) {
    console.info('Admin bootstrap skipped; an Admin account already exists');
    return;
  }

  if (configuredValues.some((value) => !value)) {
    throw new Error('ADMIN_BOOTSTRAP_NAME, ADMIN_BOOTSTRAP_EMAIL, and ADMIN_BOOTSTRAP_PASSWORD must all be set');
  }
  if (!name || !email || !password.trim()) {
    throw new Error('Admin bootstrap name, email, and password must not be empty');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('ADMIN_BOOTSTRAP_EMAIL must be a valid email address');
  }
  if (password.length < 8) {
    throw new Error('ADMIN_BOOTSTRAP_PASSWORD must be at least 8 characters');
  }
  if (await User.exists({ email })) {
    throw new Error('Admin bootstrap email already belongs to an account; no role changes were made');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  try {
    await User.create({ name, email, passwordHash, role: 'Admin' });
    console.info('Bootstrap Admin account created');
  } catch (error) {
    if (error.code === 11000 && await User.exists({ role: 'Admin' })) {
      console.info('Admin bootstrap skipped; an Admin account was created concurrently');
      return;
    }
    throw new Error('Failed to create bootstrap Admin account');
  }
};

const startServer = async () => {
  await connectDB();
  await bootstrapAdmin();
  app.listen(PORT, () => {
    console.log(`Auth Service listening on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error('Auth service startup failed:', error.message);
  process.exit(1);
});
