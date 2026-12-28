import { Schema, model } from 'mongoose';

const opts = { timestamps: true } as const;
const image = { url: { type: String, default: '' }, publicId: { type: String, default: '' } };

export const Admin = model('Admin', new Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  tokenVersion: { type: Number, default: 0 },
}, opts));

export const STATUSES = ['New', 'Contacted', 'Follow-up', 'Demo Scheduled', 'Converted', 'Closed'] as const;

export const Enquiry = model('Enquiry', new Schema({
  enquiryId: { type: String, required: true, unique: true },
  type: { type: String, enum: ['demo', 'contact'], required: true },
  studentName: String, parentName: String, name: String,
  mobile: { type: String, required: true },
  standard: Number, medium: String, subject: String,
  demoDate: String, message: String,
  status: { type: String, enum: STATUSES, default: 'New' },
  notes: [{ text: String, by: String, at: { type: Date, default: Date.now } }],
  dedupeKey: { type: String, required: true, unique: true },
}, opts));

export const Course = model('Course', new Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  standard: { type: Number, required: true },
  programme: { type: String, required: true },
  summary: String, description: String,
  subjects: [String], mediums: [String],
  fees: String, batchTimings: String, duration: String,
  visible: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
}, opts));

export const Result = model('Result', new Schema({
  name: { type: String, required: true },
  standard: { type: Number, required: true },
  year: String, marks: String,
  percentage: { type: Number, required: true },
  photo: image,
  consent: { type: Boolean, default: false },
  published: { type: Boolean, default: false },
  adminNote: String,
}, opts));

export const Faculty = model('Faculty', new Schema({
  name: { type: String, required: true },
  qualification: String, specialization: String, experience: String,
  photo: image,
  visible: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
}, opts));

export const Gallery = model('Gallery', new Schema({
  image,
  description: { type: String, required: true },
  category: { type: String, required: true },
  visible: { type: Boolean, default: true },
}, opts));

export const Testimonial = model('Testimonial', new Schema({
  name: { type: String, required: true },
  review: { type: String, required: true },
  standard: Number,
  photo: image,
  approved: { type: Boolean, default: false },
  published: { type: Boolean, default: false },
}, opts));

export const DEFAULT_SETTINGS = {
  instituteName: 'Sahyadri Coaching Classes',
  logoUrl: '/logo.webp',
  phones: ['7709571478', '8805122627', '9511636897'],
  whatsapp: '7709571478',
  email: '',
  address: 'B.O.T. Complex, opposite Supari Baug, next to the Bus Stand, Jamner, Maharashtra, India',
  addressMr: 'बी ओ टी कॉम्प्लेक्स, सुपारी बागे समोर, बस स्टँड शेजारी, जामनेर',
  mapQuery: 'BOT Complex, near Bus Stand, Jamner, Maharashtra',
  hours: '',
  facebook: '', instagram: '', youtube: '',
  heroImage: '',
  heroTitle: 'Building Strong Foundations.\nCreating Brighter Futures.',
  heroText: 'Quality education for students from Class 5th to 10th, with a focus on conceptual understanding, individual attention and academic excellence.',
  introText: 'Sahyadri Coaching Classes teaches students of Classes 5th to 10th in Jamner, in Marathi and Semi-English medium.\n\nOur approach starts with fundamentals. A student who understands why something works can answer a question they have not seen before. We teach concepts first, give each student individual attention, and build consistency through regular practice and review.',
  galleryCategories: ['Classrooms', 'Teaching Activities', 'Student Achievements', 'Celebrations', 'Events', 'Institute Activities'],
};

export const Settings = model('Settings', new Schema(
  Object.fromEntries(Object.entries(DEFAULT_SETTINGS).map(([k, v]) =>
    [k, Array.isArray(v) ? { type: [String], default: v } : { type: String, default: v }])),
  { ...opts, minimize: false },
));

export const getSettings = () =>
  Settings.findOneAndUpdate({}, {}, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }).lean();
