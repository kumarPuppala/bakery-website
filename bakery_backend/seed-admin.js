import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const adminEmail = (process.env.ADMIN_EMAIL || 'admin@bakery.local').toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || '';
const adminName = process.env.ADMIN_NAME || 'Bakery Admin';

const KNOWN_PLACEHOLDERS = new Set([
  'Admin@12345',
  'replace-with-a-strong-password',
  'change-me',
  'changeme',
  'password',
  'password123',
]);

function passwordProblem(password) {
  if (!password) {
    return 'ADMIN_PASSWORD is not set.';
  }
  if (password.length < 8) {
    return 'ADMIN_PASSWORD must be at least 8 characters.';
  }
  if (KNOWN_PLACEHOLDERS.has(password)) {
    return 'ADMIN_PASSWORD is a known demo/placeholder value.';
  }
  if (/^(admin|bakery|password)[@!._-]?\d*$/i.test(password)) {
    return 'ADMIN_PASSWORD is too predictable.';
  }
  return null;
}

async function seedAdmin() {
  const problem = passwordProblem(adminPassword);

  if (problem) {
    console.error(`❌ ${problem}`);
    console.error(
      '   Set a strong ADMIN_PASSWORD in bakery_backend/.env, then run npm run seed:admin again.'
    );
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📦 Connected to MongoDB');

    let admin = await User.findOne({ email: adminEmail });

    if (admin) {
      admin.name = adminName;
      admin.role = 'admin';
      admin.passwordHash = await bcrypt.hash(adminPassword, 12);
      await admin.save();
      console.log(`♻️  Admin account updated: ${adminEmail}`);
    } else {
      admin = await User.create({
        name: adminName,
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPassword, 12),
        role: 'admin',
      });
      console.log(`✅ Admin account created: ${adminEmail}`);
    }

    console.log('🔐 Password set from ADMIN_PASSWORD (not printed).');
    console.log('⚠️  Keep ADMIN_PASSWORD secret and never commit .env.');

    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
    process.exit(1);
  }
}

seedAdmin();
