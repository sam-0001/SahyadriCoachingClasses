import { createHash, randomBytes } from 'node:crypto';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { Course, Enquiry, Faculty, Gallery, Result, Testimonial, getSettings } from './models.js';
import { HttpError, istDate } from './util.js';

export const publicApi = Router();

publicApi.get('/settings', async (_q, res) => {
  const { _id, __v, createdAt, updatedAt, ...s } = (await getSettings()) as Record<string, unknown>;
  res.json(s);
});
publicApi.get('/courses', async (_q, res) => {
  res.json(await Course.find({ visible: true }).sort({ standard: 1, order: 1 }).select('-__v').lean());
});
publicApi.get('/results', async (_q, res) => {
  res.json(await Result.find({ published: true, consent: true }).sort({ year: -1, percentage: -1 })
    .select('name standard year marks percentage photo.url').lean());
});
publicApi.get('/faculty', async (_q, res) => {
  res.json(await Faculty.find({ visible: true }).sort({ order: 1 }).select('name qualification specialization experience photo.url').lean());
});
publicApi.get('/gallery', async (_q, res) => {
  res.json(await Gallery.find({ visible: true }).sort({ createdAt: -1 }).select('description category image.url').lean());
});
publicApi.get('/testimonials', async (_q, res) => {
  res.json(await Testimonial.find({ approved: true, published: true }).sort({ createdAt: -1 }).select('name review standard photo.url').lean());
});

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 6, standardHeaders: 'draft-8', legacyHeaders: false,
  message: { error: 'Too many submissions. Please try again later or call us.' },
});

const text = (label: string, max = 80) =>
  z.string({ error: `${label} is required` }).trim().min(2, `${label} is required`).max(max, `${label} is too long`);
const mobile = z.string({ error: 'Mobile number is required' })
  .transform((v) => v.replace(/[\s-]/g, '').replace(/^(\+91|91(?=\d{10}$)|0)/, ''))
  .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'));

const demoSchema = z.object({
  studentName: text('Student name'),
  parentName: text('Parent/guardian name'),
  mobile,
  standard: z.coerce.number({ error: 'Select a standard' }).int().min(5, 'Select a standard').max(10, 'Select a standard'),
  medium: z.enum(['Marathi', 'Semi-English'], { error: 'Select a medium' }),
  subject: z.enum(['Mathematics', 'Science', 'English', 'Marathi', 'All Subjects'], { error: 'Select a subject' }),
  demoDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date')
    .refine((d) => !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d), 'Choose a valid date')
    .refine((d) => d >= istDate(), 'The date cannot be in the past')
    .refine((d) => d <= istDate(60), 'Choose a date within the next 60 days'),
  message: z.string().trim().max(1000, 'Message is too long').optional().default(''),
});

const contactSchema = z.object({
  name: text('Name'),
  mobile,
  message: text('Message', 1000),
});

const mailer = process.env.SMTP_HOST && process.env.NOTIFY_EMAIL
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: process.env.SMTP_PORT === '465',
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    })
  : null;

async function submit(type: 'demo' | 'contact', data: Record<string, unknown>) {
  const who = String(data.studentName ?? data.name).toLowerCase();
  // One submission of a given kind, per person and number, per day. The unique index makes this race-safe.
  const dedupeKey = createHash('sha256').update([type, data.mobile, who, istDate()].join('|')).digest('hex');
  const enquiryId = `SCC-${istDate().replaceAll('-', '')}-${randomBytes(3).toString('hex').toUpperCase()}`;
  try {
    await Enquiry.create({ ...data, type, enquiryId, dedupeKey });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) throw new HttpError(409, 'We have already received this enquiry today. We will contact you soon.');
    throw e;
  }
  mailer?.sendMail({
    from: process.env.SMTP_USER || process.env.NOTIFY_EMAIL, to: process.env.NOTIFY_EMAIL,
    subject: `New ${type} enquiry ${enquiryId}`,
    text: `A new ${type} enquiry was received. Sign in to the admin dashboard to view it.\nReference: ${enquiryId}`,
  }).catch((e) => console.error('Notification email failed:', e.message));
  return enquiryId;
}

for (const [route, type, schema] of [['/enquiries/demo', 'demo', demoSchema], ['/enquiries/contact', 'contact', contactSchema]] as const) {
  publicApi.post(route, limiter, async (req, res) => {
    if (req.body?.website) return void res.status(400).json({ error: 'Submission rejected.' }); // honeypot
    res.status(201).json({ enquiryId: await submit(type, schema.parse(req.body ?? {})) });
  });
}
