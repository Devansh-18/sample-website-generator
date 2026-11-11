import dns from 'node:dns';
import mongoose from 'mongoose';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Graceful fallback
}
import bcrypt from 'bcryptjs';
import { User } from '../models/User';

// Load environment variables directly from .env.local with zero fallbacks
if (typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile('.env.local');
  } catch {
    // If .env.local not found, rely on active process.env
  }
}

async function seedSuperAdmin() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('Strict Error: MONGODB_URI is not set in environment. No fallbacks allowed.');
  }

  const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD;
  const name = process.env.SUPER_ADMIN_NAME?.trim() || 'Super Admin';

  if (!email || !password) {
    throw new Error(
      'Strict Error: Both SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD must be configured in environment (.env.local). No fallbacks allowed.'
    );
  }

  console.log('Connecting to MongoDB...');
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB database.');

  console.log(`Seeding Super Admin for: ${email}`);
  const passwordHash = await bcrypt.hash(password, 12);

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    existingUser.name = name;
    existingUser.role = 'super_admin';
    existingUser.passwordHash = passwordHash;
    await existingUser.save();
    console.log(`✓ Existing user updated to Super Admin.`);
    console.log(`  User ID: ${existingUser._id}`);
    console.log(`  Email:   ${existingUser.email}`);
    console.log(`  Role:    ${existingUser.role}`);
  } else {
    const newUser = new User({
      email,
      name,
      role: 'super_admin',
      passwordHash,
    });
    await newUser.save();
    console.log(`✓ New Super Admin account successfully created.`);
    console.log(`  User ID: ${newUser._id}`);
    console.log(`  Email:   ${newUser.email}`);
    console.log(`  Role:    ${newUser.role}`);
  }

  await mongoose.disconnect();
  console.log('Disconnected from MongoDB.');
}

seedSuperAdmin().catch((err) => {
  console.error('Seed Super Admin Failed:', err);
  process.exit(1);
});

