import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from './config.js';
import { Admin } from './models.js';

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!email || !password || password.length < 12) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters), then run again.');
  process.exit(1);
}
await mongoose.connect(env.mongo);
// Running again for the same email resets the password and signs out existing sessions.
await Admin.updateOne({ email }, { $set: { passwordHash: await bcrypt.hash(password, 12) }, $inc: { tokenVersion: 1 } }, { upsert: true });
console.log(`Admin ready: ${email}`);
await mongoose.disconnect();
