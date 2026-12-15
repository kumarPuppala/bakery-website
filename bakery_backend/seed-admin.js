import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const adminEmail = (process.env.ADMIN_EMAIL || 'admin@bakery.local').toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
const adminName = process.env.ADMIN_NAME || 'Bakery Admin';

async function seedAdmin() {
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

    console.log(`🔑 Password: ${adminPassword}`);
    console.log('⚠️  Change this password before deploying to production.');

    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
    process.exit(1);
  }
}

seedAdmin();
