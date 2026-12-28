import { randomBytes } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import sharp from 'sharp';
import { env, UPLOAD_DIR } from './config.js';
import { HttpError } from './util.js';

if (env.cloudinary) cloudinary.config(env.cloudinary);

/** Re-encodes to WebP (which also strips EXIF/GPS data) and stores the image. */
export async function storeImage(input: Buffer) {
  let buf: Buffer;
  try {
    const meta = await sharp(input).metadata();
    if (!['jpeg', 'png', 'webp', 'avif'].includes(meta.format ?? '') && meta.compression !== 'av1') throw new Error();
    buf = await sharp(input).rotate().resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  } catch {
    throw new HttpError(400, 'Please upload a JPG, PNG, WebP or AVIF image.');
  }
  if (env.cloudinary) {
    return new Promise<{ url: string; publicId: string }>((resolve, reject) => {
      cloudinary.uploader.upload_stream({ folder: 'sahyadri' }, (err, r) =>
        err || !r ? reject(err) : resolve({ url: r.secure_url, publicId: r.public_id })).end(buf);
    });
  }
  const name = `${randomBytes(16).toString('hex')}.webp`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), buf);
  return { url: `/uploads/${name}`, publicId: name };
}

export async function removeImage(publicId?: string | null) {
  if (!publicId) return;
  try {
    if (env.cloudinary && publicId.startsWith('sahyadri/')) await cloudinary.uploader.destroy(publicId);
    else await unlink(path.join(UPLOAD_DIR, path.basename(publicId)));
  } catch { /* already gone */ }
}
