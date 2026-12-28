import bcrypt from 'bcryptjs';
import { Router, type RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import type { Model } from 'mongoose';
import multer from 'multer';
import { z } from 'zod';
import { env } from './config.js';
import { removeImage, storeImage } from './images.js';
import { Admin, Course, Enquiry, Faculty, Gallery, Result, STATUSES, Settings, Testimonial, getSettings } from './models.js';
import { HttpError } from './util.js';

export const adminApi = Router();
const COOKIE = 'scc_admin';
const cookieOpts = { httpOnly: true, sameSite: 'strict', secure: env.prod, path: '/api/admin' } as const;

// Cross-site pages cannot set this header without a CORS preflight, which we never allow.
adminApi.use((req, _res, next) => {
  if (req.method !== 'GET' && req.get('x-requested-with') !== 'scc') throw new HttpError(403, 'Forbidden');
  next();
});

adminApi.post('/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true,
  message: { error: 'Too many attempts. Try again in 15 minutes.' } }), async (req, res) => {
  const { email, password } = z.object({ email: z.string().max(200), password: z.string().max(200) }).parse(req.body);
  const admin = await Admin.findOne({ email: email.trim().toLowerCase() });
  const ok = await bcrypt.compare(password, admin?.passwordHash ?? '$2b$12$C6UzMDM.H6dfI/f/IKcEeO7ZkHh1z8Q0vK5pGZp0sVnqKz8yQmS2e');
  if (!admin || !ok) throw new HttpError(401, 'Incorrect email or password.');
  res.cookie(COOKIE, jwt.sign({ sub: admin.id, v: admin.tokenVersion }, env.jwtSecret, { expiresIn: '8h' }), { ...cookieOpts, maxAge: 8 * 3600 * 1000 });
  res.json({ email: admin.email });
});

const requireAdmin: RequestHandler = async (req, res, next) => {
  try {
    const p = jwt.verify(req.cookies?.[COOKIE] ?? '', env.jwtSecret, { algorithms: ['HS256'] }) as { sub: string; v: number };
    const admin = await Admin.findById(p.sub);
    if (!admin || admin.tokenVersion !== p.v) throw new Error();
    res.locals.admin = admin;
  } catch {
    throw new HttpError(401, 'Please sign in.');
  }
  next();
};
adminApi.use(requireAdmin);

adminApi.get('/me', (_q, res) => { res.json({ email: res.locals.admin.email }); });
adminApi.post('/logout', async (_q, res) => {
  await Admin.updateOne({ _id: res.locals.admin._id }, { $inc: { tokenVersion: 1 } });
  res.clearCookie(COOKIE, cookieOpts).json({ ok: true });
});

adminApi.get('/overview', async (_q, res) => {
  const [total, fresh, followUps, courses, published, faculty, recent] = await Promise.all([
    Enquiry.countDocuments(), Enquiry.countDocuments({ status: 'New' }), Enquiry.countDocuments({ status: 'Follow-up' }),
    Course.countDocuments(), Result.countDocuments({ published: true }), Faculty.countDocuments(),
    Enquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  res.json({ total, fresh, followUps, courses, published, faculty, recent });
});

/* Enquiries */
adminApi.get('/enquiries', async (req, res) => {
  const q = z.object({
    search: z.string().max(80).optional(), standard: z.coerce.number().optional(), status: z.enum(STATUSES).optional(),
    from: z.iso.date().optional(), to: z.iso.date().optional(), page: z.coerce.number().int().min(1).default(1),
  }).parse(Object.fromEntries(Object.entries(req.query).filter(([, v]) => v !== '')));
  const f: Record<string, unknown> = {};
  if (q.standard) f.standard = q.standard;
  if (q.status) f.status = q.status;
  if (q.from || q.to) f.createdAt = {
    ...(q.from && { $gte: new Date(`${q.from}T00:00:00+05:30`) }),
    ...(q.to && { $lte: new Date(`${q.to}T23:59:59.999+05:30`) }),
  };
  if (q.search) {
    const rx = new RegExp(q.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    f.$or = ['enquiryId', 'studentName', 'parentName', 'name', 'mobile'].map((k) => ({ [k]: rx }));
  }
  const [items, total] = await Promise.all([
    Enquiry.find(f).sort({ createdAt: -1 }).skip((q.page - 1) * 20).limit(20).select('-dedupeKey').lean(),
    Enquiry.countDocuments(f),
  ]);
  res.json({ items, total, pages: Math.max(1, Math.ceil(total / 20)) });
});

adminApi.patch('/enquiries/:id', async (req, res) => {
  const b = z.object({ status: z.enum(STATUSES).optional(), note: z.string().trim().min(1).max(1000).optional() }).parse(req.body);
  const doc = await Enquiry.findByIdAndUpdate(req.params.id, {
    ...(b.status && { status: b.status }),
    ...(b.note && { $push: { notes: { text: b.note, by: res.locals.admin.email, at: new Date() } } }),
  }, { returnDocument: 'after' }).select('-dedupeKey').lean();
  if (!doc) throw new HttpError(404, 'Enquiry not found');
  res.json(doc);
});

adminApi.delete('/enquiries/:id', async (req, res) => {
  if (!(await Enquiry.findByIdAndDelete(req.params.id))) throw new HttpError(404, 'Enquiry not found');
  res.json({ ok: true });
});

/* Image upload */
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 3 * 1024 * 1024, files: 1 } });
adminApi.post('/upload', upload.single('image'), async (req, res) => {
  if (!req.file) throw new HttpError(400, 'No image received.');
  res.status(201).json(await storeImage(req.file.buffer));
});

/* Content CRUD */
const str = (max = 200) => z.string().trim().max(max);
const req_ = (label: string, max = 200) => str(max).min(1, `${label} is required`);
const std = z.coerce.number().int().min(5, 'Class must be 5 to 10').max(10, 'Class must be 5 to 10');
const image = z.object({
  url: str(500).refine((u) => !u || u.startsWith('/uploads/') || u.startsWith('https://res.cloudinary.com/'), 'Upload the image'),
  publicId: str(300),
});

function crud(name: string, model: Model<any>, schema: z.ZodObject<any>, imageKey?: string, check?: (d: any) => void) {
  adminApi.get(`/${name}`, async (_q, res) => { res.json(await model.find().sort({ order: 1, standard: 1, createdAt: 1 }).lean()); });
  adminApi.post(`/${name}`, async (req, res) => {
    const data = schema.parse(req.body);
    check?.(data);
    res.status(201).json(await model.create(data));
  });
  adminApi.put(`/${name}/:id`, async (req, res) => {
    const data = schema.parse(req.body) as Record<string, any>;
    check?.(data);
    const doc = await model.findById(req.params.id);
    if (!doc) throw new HttpError(404, 'Not found');
    const old = imageKey ? doc.get(`${imageKey}.publicId`) : null;
    doc.set(data);
    await doc.save();
    if (imageKey && old && old !== doc.get(`${imageKey}.publicId`)) await removeImage(old);
    res.json(doc);
  });
  adminApi.delete(`/${name}/:id`, async (req, res) => {
    const doc = await model.findByIdAndDelete(req.params.id);
    if (!doc) throw new HttpError(404, 'Not found');
    if (imageKey) await removeImage(doc.get(`${imageKey}.publicId`));
    res.json({ ok: true });
  });
}

crud('courses', Course, z.object({
  title: req_('Title'), slug: req_('Web address', 60).regex(/^[a-z0-9-]+$/, 'Use lowercase letters, numbers and hyphens'),
  standard: std, programme: z.enum(['foundation', 'excellence', 'ssc']),
  summary: str(300), description: str(4000), subjects: z.array(str(60)).max(12), mediums: z.array(str(40)).max(4),
  fees: str(), batchTimings: str(), duration: str(), visible: z.boolean(), order: z.coerce.number(),
}));
crud('results', Result, z.object({
  name: req_('Name'), standard: std, year: str(20), marks: str(200),
  percentage: z.coerce.number().min(0).max(100, 'Percentage must be 0 to 100'),
  photo: image, consent: z.boolean(), published: z.boolean(), adminNote: str(500),
}), 'photo', (d) => {
  if (d.published && !d.year) throw new HttpError(400, 'Enter the examination year before publishing.', { year: 'Required to publish' });
  if (d.published && !d.consent) throw new HttpError(400, 'Confirm parental consent before publishing.', { consent: 'Required to publish' });
});
crud('faculty', Faculty, z.object({
  name: req_('Name'), qualification: str(), specialization: str(), experience: str(),
  photo: image, visible: z.boolean(), order: z.coerce.number(),
}), 'photo');
crud('gallery', Gallery, z.object({
  image: image.refine((i) => !!i.url, 'Upload an image'), description: req_('Description'), category: req_('Category', 60), visible: z.boolean(),
}), 'image');
crud('testimonials', Testimonial, z.object({
  name: req_('Name'), review: req_('Review', 1000), standard: std.optional(), photo: image, approved: z.boolean(), published: z.boolean(),
}), 'photo', (d) => {
  if (d.published && !d.approved) throw new HttpError(400, 'Approve the testimonial before publishing it.');
});

/* Bulk publishing of exam results */
adminApi.post('/results-bulk', async (req, res) => {
  const b = z.discriminatedUnion('action', [
    z.object({ action: z.literal('publish'), ids: z.array(z.string()).min(1).max(200), year: req_('Year', 20), consent: z.literal(true, { error: 'Confirm consent first' }) }),
    z.object({ action: z.literal('unpublish'), ids: z.array(z.string()).min(1).max(200) }),
  ]).parse(req.body);
  await Result.updateMany({ _id: { $in: b.ids } }, b.action === 'publish' ? { year: b.year, consent: true, published: true } : { published: false });
  res.json({ ok: true });
});

/* Settings */
const link = str(300).refine((u) => !u || /^https:\/\//.test(u), 'Use a full https:// link');
const phone = str(15).regex(/^[6-9]\d{9}$/, 'Use 10-digit mobile numbers');
adminApi.put('/settings', async (req, res) => {
  const data = z.object({
    instituteName: req_('Institute name'),
    logoUrl: str(500).refine((u) => u.startsWith('/') || u.startsWith('https://res.cloudinary.com/'), 'Upload the logo'),
    phones: z.array(phone).min(1, 'Add at least one number').max(5),
    whatsapp: z.union([z.literal(''), phone]),
    email: z.union([z.literal(''), z.email('Invalid email')]),
    address: req_('Address', 400), addressMr: str(400), mapQuery: str(300), hours: str(400),
    facebook: link, instagram: link, youtube: link, heroImage: str(500),
    heroTitle: req_('Heading', 200), heroText: req_('Text', 600), introText: req_('Introduction', 3000),
    galleryCategories: z.array(req_('Category', 60)).min(1).max(20),
  }).parse(req.body);
  await getSettings();
  await Settings.updateOne({}, data);
  res.json(data);
});

