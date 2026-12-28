import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, '..');
export const UPLOAD_DIR = path.join(ROOT, 'uploads');
export const CLIENT_DIST = path.resolve(ROOT, '../client/dist');

const need = (k: string) => {
  const v = process.env[k];
  if (!v) throw new Error(`Missing environment variable ${k}. See .env.example`);
  return v;
};

export const env = {
  prod: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT || 5000),
  siteUrl: (process.env.SITE_URL || 'http://localhost:5000').replace(/\/$/, ''),
  mongo: need('MONGODB_URI'),
  jwtSecret: need('JWT_SECRET'),
  trustProxy: Number(process.env.TRUST_PROXY || 0),
  cloudinary: process.env.CLOUDINARY_CLOUD_NAME
    ? { cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: need('CLOUDINARY_API_KEY'), api_secret: need('CLOUDINARY_API_SECRET') }
    : null,
};
if (env.jwtSecret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters');
