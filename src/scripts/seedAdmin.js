/**
 * Creates the first admin user if no users exist.
 * Usage: MONGODB_URI=... JWT_SECRET=... ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run seed:admin
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Set MONGODB_URI');
    process.exit(1);
  }
  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const name = process.env.ADMIN_NAME || 'Admin';

  await mongoose.connect(uri);
  const count = await User.countDocuments();
  if (count > 0) {
    console.log('Users already exist; skipping seed.');
    await mongoose.disconnect();
    return;
  }
  await User.create({
    name,
    email,
    password,
    role: 'admin',
    status: 'active',
  });
  console.log(`Admin created: ${email}`);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
