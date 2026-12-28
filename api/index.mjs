import crypto from 'node:crypto';
import { del, get, put } from '@vercel/blob';

const COOKIE = 'scc_admin';
const STATUSES = ['New', 'Contacted', 'Follow-up', 'Demo Scheduled', 'Converted', 'Closed'];
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const MIME_EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' };

const istDate = (days = 0) =>
  new Date(Date.now() + days * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

const newId = () => crypto.randomBytes(12).toString('hex');

const DEFAULT_SETTINGS = {
  instituteName: 'Sahyadri Coaching Classes',
  logoUrl: '/logo.webp',
  phones: ['7709571478', '8805122627', '9511636897'],
  whatsapp: '7709571478',
  email: '',
  address: 'B.O.T. Complex, opposite Supari Baug, next to the Bus Stand, Jamner, Maharashtra, India',
  addressMr: 'बी ओ टी कॉम्प्लेक्स, सुपारी बागे समोर, बस स्टँड शेजारी, जामनेर',
  mapQuery: 'BOT Complex, near Bus Stand, Jamner, Maharashtra',
  hours: '',
  facebook: '',
  instagram: '',
  youtube: '',
  heroImage: '',
  heroTitle: 'Building Strong Foundations.\nCreating Brighter Futures.',
  heroText:
    'Quality education for students from Class 5th to 10th, with a focus on conceptual understanding, individual attention and academic excellence.',
  introText:
    'Sahyadri Coaching Classes teaches students of Classes 5th to 10th in Jamner, in Marathi and Semi-English medium.\n\nOur approach starts with fundamentals. A student who understands why something works can answer a question they have not seen before. We teach concepts first, give each student individual attention, and build consistency through regular practice and review.',
  galleryCategories: [
    'Classrooms',
    'Teaching Activities',
    'Student Achievements',
    'Celebrations',
    'Events',
    'Institute Activities',
  ],
};

const COURSE_INFO = {
  5: ['foundation', 'Building comfort with numbers, language and scientific curiosity.', 'Class 5th is where study habits form. Lessons focus on reading with understanding, confident arithmetic and asking why. Regular written practice helps students express what they know.'],
  6: ['foundation', 'Strengthening basics before the subjects grow wider.', 'In Class 6th, ideas such as ratio, integers and early algebra appear. We connect each new idea to what the student already knows, and revisit weak areas before moving on.'],
  7: ['foundation', 'Turning understanding into steady, independent practice.', 'Class 7th prepares students for the demands of high school. Emphasis is on step-wise problem solving, clear written answers and working independently.'],
  8: ['excellence', 'Deeper concepts and disciplined exam habits.', 'Class 8th introduces more abstract Mathematics and Science. Students learn to organise their study, practise regularly and review their mistakes.'],
  9: ['excellence', 'Preparing the ground for the SSC year.', 'Class 9th carries much of the foundation for Class 10th. We close gaps early, build speed and accuracy, and introduce students to longer written papers.'],
  10: ['ssc', 'Focused preparation for the SSC board examination.', 'The SSC year calls for complete coverage, repeated revision and practice under exam conditions. Students work through chapters, take assessments and receive feedback on how to present answers.'],
};

const FACULTY_SEED = [
  ['अमोल मुळे सर', 'M.Sc. Physics, B.Ed', '/demo/f0.webp'],
  ['दिपक अहिरे सर', 'B.A.B.Ed / TET / TAIT', '/demo/f1.webp'],
  ['दिनेशसिंह राजपूत सर', 'M.A.B.Ed., D.Ed / TET / TAIT / CTET', '/demo/f2.webp'],
  ['आकाश जगताप सर', 'M.Sc. Chemistry', '/demo/f3.webp'],
];

const RESULTS_SEED = [
  ['दिपक तायडे', 93.4], ['खुशी सोनवणे', 91.8], ['करण लामखेडे', 91.0], ['अंजली सैतवाल', 89.6],
  ['पार्थ पाटील', 89.4], ['जागृती पाटील', 89.4], ['विवेक नाईक', 88.6], ['तृप्ती तायडे', 88.4],
  ['तुषार लवंगे', 87.4], ['राधेय अहिरे', 87.4], ['प्राची चौधरी', 87.2], ['प्रांजल पाटील', 86.6],
  ['दिग्विजय बोरसे', 86.6], ['हर्षल सपकाळ', 86.6], ['प्राची पाटील', 86.4], ['ध्रुव गुजर', 86.2],
  ['मनिष महाजन', 86.2], ['यश चौधरी', 85.8], ['रोशन बिनवाडे', 85.2], ['उमाकांत माळी', 84.8],
  ['लिना सुरळकर', 84.6], ['प्रतिक हिवाळे', 83.8], ['आदित्य जिजांग', 83.8], ['महेश चव्हाण', 83.6],
  ['मयुर पाटील', 83.4], ['तेजस्विनी पाटील', 83.0], ['हर्षाली चव्हाण', 83.0], ['धनंजय पाटील', 82.2],
  ['क्न राजपुरे', 82.0], ['पियुष किरोते', 82.8], ['रोशन राजपूत', 82.8], ['कल्पेश कुमावत', 82.0],
  ['देविका माळी', 81.8], ['वैष्णवी लोखंडे', 81.6], ['रोहित पाटील', 81.0], ['किर्ती महाजन', 81.4],
  ['यश पाटील', 80.0], ['कल्पना इटकर', 86.0], ['हर्षल पाटील', 82.8], ['दुर्गेश बारी', 82.8],
];

const createSeedState = () => ({
  settings: { ...DEFAULT_SETTINGS, phones: [...DEFAULT_SETTINGS.phones], galleryCategories: [...DEFAULT_SETTINGS.galleryCategories] },
  courses: Object.entries(COURSE_INFO).map(([n, [programme, summary, description]], idx) => ({
    _id: `course-${n}`,
    title: `Class ${n}th`,
    slug: `class-${n}`,
    standard: Number(n),
    programme,
    summary,
    description,
    subjects: ['Mathematics', 'Science', 'English', 'Marathi'],
    mediums: ['Marathi', 'Semi-English'],
    fees: '',
    batchTimings: '',
    duration: '',
    visible: true,
    order: idx,
  })),
  faculty: FACULTY_SEED.map(([name, qualification, url], i) => ({
    _id: `faculty-${i}`,
    name,
    qualification,
    specialization: '',
    experience: '',
    photo: { url, publicId: '' },
    visible: true,
    order: i,
  })),
  results: RESULTS_SEED.map(([name, percentage], i) => ({
    _id: `result-${i}`,
    name,
    percentage,
    standard: 10,
    year: '',
    marks: '',
    photo: { url: '', publicId: '' },
    consent: false,
    published: false,
    adminNote: 'Demo record. Click Edit to upload a photograph (max 3 MB).',
  })),
  gallery: [],
  testimonials: [],
  enquiries: [],
  dedupe: [],
});

const secret = () => process.env.JWT_SECRET || '';
const hasBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const statePath = () => {
  const key = crypto.createHmac('sha256', secret() || 'demo').update('sahyadri-demo-state-v1').digest('hex').slice(0, 24);
  return `state/${key}.json`;
};

let memStore = createSeedState();

const loadState = async () => {
  if (!hasBlob()) return memStore;
  const result = await get(statePath(), { access: 'public', useCache: false });
  if (!result || result.statusCode !== 200) {
    const fresh = createSeedState();
    await saveState(fresh);
    return fresh;
  }
  const text = await new Response(result.stream).text();
  try {
    const parsed = JSON.parse(text);
    const base = createSeedState();
    return {
      settings: { ...base.settings, ...(parsed.settings || {}) },
      courses: Array.isArray(parsed.courses) ? parsed.courses : base.courses,
      faculty: Array.isArray(parsed.faculty) ? parsed.faculty : base.faculty,
      results: Array.isArray(parsed.results) ? parsed.results : base.results,
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : [],
      testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : [],
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      dedupe: Array.isArray(parsed.dedupe) ? parsed.dedupe : [],
    };
  } catch {
    return createSeedState();
  }
};

const saveState = async (state) => {
  memStore = state;
  if (!hasBlob()) return;
  await put(statePath(), JSON.stringify(state), {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
  });
};

const removeBlobUrl = async (url) => {
  if (!hasBlob() || !url || !String(url).includes('.blob.vercel-storage.com/')) return;
  try { await del(url); } catch { /* already deleted */ }
};

const json = (res, status, data) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
};

const detectImageMime = (buf) => {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png';
  if (buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  if (buf.length >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buf.subarray(8, 12).toString('ascii');
    if (brand === 'avif' || brand === 'avis' || brand === 'mif1') return 'image/avif';
  }
  return '';
};

const parseMultipartImage = async (req) => {
  const ct = String(req.headers['content-type'] || '');
  const m = ct.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  if (!m) return { error: 'Invalid upload request.' };
  const boundary = Buffer.from(`--${m[1] || m[2]}`);

  const chunks = [];
  let total = 0;
  const hardLimit = MAX_UPLOAD_BYTES + 256 * 1024;
  for await (const c of req) {
    total += c.length;
    if (total > hardLimit) return { error: 'Image must be 3 MB or smaller.' };
    chunks.push(c);
  }
  const raw = Buffer.concat(chunks);
  let pos = raw.indexOf(boundary);
  while (pos !== -1) {
    pos += boundary.length;
    if (raw.subarray(pos, pos + 2).toString('ascii') === '--') break;
    if (raw.subarray(pos, pos + 2).toString('ascii') === '\r\n') pos += 2;
    const next = raw.indexOf(boundary, pos);
    if (next === -1) break;
    const headerEnd = raw.indexOf('\r\n\r\n', pos);
    if (headerEnd === -1 || headerEnd >= next) { pos = next; continue; }
    const headers = raw.subarray(pos, headerEnd).toString('latin1');
    if (/name="image"/i.test(headers)) {
      let bodyEnd = next;
      if (raw[bodyEnd - 2] === 13 && raw[bodyEnd - 1] === 10) bodyEnd -= 2;
      const buf = raw.subarray(headerEnd + 4, bodyEnd);
      if (!buf.length) return { error: 'No image received.' };
      if (buf.length > MAX_UPLOAD_BYTES) return { error: 'Image must be 3 MB or smaller.' };
      const mime = detectImageMime(buf);
      if (!mime || !ALLOWED_MIME.has(mime)) return { error: 'Please upload a JPG, PNG, WebP or AVIF image.' };
      return { buf, mime };
    }
    pos = next;
  }
  return { error: 'No image received.' };
};

const readBody = async (req) => {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  const chunks = [];
  for await (const c of req) chunks.push(c);
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return {}; }
};

const parseCookies = (header = '') =>
  Object.fromEntries(
    header.split(';').map((p) => {
      const i = p.indexOf('=');
      return i > 0 ? [p.slice(0, i).trim(), decodeURIComponent(p.slice(i + 1).trim())] : ['', ''];
    }).filter(([k]) => k),
  );

const signToken = (email) => {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + 8 * 3600 * 1000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
};

const safeEq = (a, b) => {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
};

const verifyToken = (token) => {
  if (!token || !secret()) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
  if (!safeEq(sig, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data?.email || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
};

const cleanMobile = (v) => String(v ?? '').replace(/[\s-]/g, '').replace(/^(\+91|91(?=\d{10}$)|0)/, '');

const validateEnquiry = (type, b) => {
  const fields = {};
  const need = (k, label, max = 80) => {
    const v = String(b?.[k] ?? '').trim();
    if (v.length < 2) fields[k] = `${label} is required`;
    else if (v.length > max) fields[k] = `${label} is too long`;
    return v;
  };
  const mobile = cleanMobile(b?.mobile);
  if (!/^[6-9]\d{9}$/.test(mobile)) fields.mobile = 'Enter a valid 10-digit Indian mobile number';

  if (type === 'contact') {
    const name = need('name', 'Name');
    const message = need('message', 'Message', 1000);
    return { fields, data: { name, mobile, message } };
  }
  const studentName = need('studentName', 'Student name');
  const parentName = need('parentName', 'Parent/guardian name');
  const standard = Number(b?.standard);
  if (!Number.isInteger(standard) || standard < 5 || standard > 10) fields.standard = 'Select a standard';
  const medium = String(b?.medium ?? '');
  if (!['Marathi', 'Semi-English'].includes(medium)) fields.medium = 'Select a medium';
  const subject = String(b?.subject ?? '');
  if (!['Mathematics', 'Science', 'English', 'Marathi', 'All Subjects'].includes(subject)) fields.subject = 'Select a subject';
  const demoDate = String(b?.demoDate ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(demoDate) || Number.isNaN(Date.parse(demoDate)) || demoDate < istDate() || demoDate > istDate(60)) {
    fields.demoDate = 'Choose a date from today to 60 days ahead';
  }
  const message = String(b?.message ?? '').trim().slice(0, 1000);
  return { fields, data: { studentName, parentName, mobile, standard, medium, subject, demoDate, message } };
};

export default async function handler(req, res) {
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const rewritten = url.searchParams.get('__path');
    const rawPath = rewritten !== null ? `/api/${rewritten}` : url.pathname;
    const pathname = rawPath.replace(/\/+$/, '') || '/';
    const method = (req.method || 'GET').toUpperCase();

    // Prevent stale browser/edge caching for dynamic API data
    res.setHeader('Cache-Control', 'no-store');

    // Public API
    if (method === 'GET' && pathname === '/api/settings') {
      const store = await loadState();
      return json(res, 200, store.settings);
    }
    if (method === 'GET' && pathname === '/api/courses') {
      const store = await loadState();
      return json(res, 200, [...store.courses].filter((c) => c.visible).sort((a, b) => a.standard - b.standard || a.order - b.order));
    }
    if (method === 'GET' && pathname === '/api/results') {
      const store = await loadState();
      return json(
        res,
        200,
        store.results
          .filter((r) => r.published && r.consent)
          .sort((a, b) => String(b.year).localeCompare(String(a.year)) || b.percentage - a.percentage)
          .map(({ _id, name, standard, year, marks, percentage, photo }) => ({ _id, name, standard, year, marks, percentage, photo })),
      );
    }
    if (method === 'GET' && pathname === '/api/faculty') {
      const store = await loadState();
      return json(
        res,
        200,
        [...store.faculty]
          .filter((f) => f.visible)
          .sort((a, b) => a.order - b.order)
          .map(({ _id, name, qualification, specialization, experience, photo }) => ({ _id, name, qualification, specialization, experience, photo })),
      );
    }
    if (method === 'GET' && pathname === '/api/gallery') {
      const store = await loadState();
      return json(res, 200, store.gallery.filter((g) => g.visible).map(({ _id, description, category, image }) => ({ _id, description, category, image })));
    }
    if (method === 'GET' && pathname === '/api/testimonials') {
      const store = await loadState();
      return json(res, 200, store.testimonials.filter((t) => t.approved && t.published).map(({ _id, name, review, standard, photo }) => ({ _id, name, review, standard, photo })));
    }

    if (method === 'POST' && (pathname === '/api/enquiries/demo' || pathname === '/api/enquiries/contact')) {
      const body = await readBody(req);
      if (body?.website) return json(res, 400, { error: 'Submission rejected.' });
      const type = pathname.endsWith('/demo') ? 'demo' : 'contact';
      const { fields, data } = validateEnquiry(type, body);
      if (Object.keys(fields).length) {
        return json(res, 400, { error: Object.values(fields)[0], fields });
      }
      const store = await loadState();
      const who = String(data.studentName ?? data.name).toLowerCase();
      const key = crypto.createHash('sha256').update([type, data.mobile, who, istDate()].join('|')).digest('hex');
      if (store.dedupe.includes(key)) {
        return json(res, 409, { error: 'We have already received this enquiry today. We will contact you soon.' });
      }
      store.dedupe = [key, ...store.dedupe].slice(0, 500);
      const enquiryId = `SCC-${istDate().replaceAll('-', '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      store.enquiries.unshift({
        _id: newId(),
        enquiryId,
        type,
        ...data,
        status: 'New',
        notes: [],
        createdAt: new Date().toISOString(),
      });
      await saveState(store);
      return json(res, 201, { enquiryId });
    }

    // Admin API
    if (pathname.startsWith('/api/admin')) {
      if (method !== 'GET' && req.headers['x-requested-with'] !== 'scc') {
        return json(res, 403, { error: 'Forbidden' });
      }

      if (method === 'POST' && pathname === '/api/admin/login') {
        const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
        const adminPass = process.env.ADMIN_PASSWORD || '';
        if (!adminEmail || !adminPass || !secret()) {
          return json(res, 503, { error: 'Admin login is not configured on this deployment.' });
        }
        const body = await readBody(req);
        const email = String(body?.email ?? '').trim().toLowerCase();
        const password = String(body?.password ?? '');
        if (!safeEq(email, adminEmail) || !safeEq(password, adminPass)) {
          return json(res, 401, { error: 'Incorrect email or password.' });
        }
        const token = signToken(adminEmail);
        res.setHeader('Set-Cookie', `${COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Secure; Path=/api/admin; Max-Age=28800`);
        return json(res, 200, { email: adminEmail });
      }

      const cookies = parseCookies(req.headers.cookie);
      const session = verifyToken(cookies[COOKIE]);
      if (!session) return json(res, 401, { error: 'Please sign in.' });

      if (method === 'GET' && pathname === '/api/admin/me') return json(res, 200, { email: session.email });
      if (method === 'POST' && pathname === '/api/admin/logout') {
        res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; SameSite=Strict; Secure; Path=/api/admin; Max-Age=0`);
        return json(res, 200, { ok: true });
      }

      if (method === 'POST' && pathname === '/api/admin/upload') {
        const parsed = await parseMultipartImage(req);
        if (parsed.error) return json(res, 400, { error: parsed.error });
        if (hasBlob()) {
          const ext = MIME_EXT[parsed.mime] || 'webp';
          const blob = await put(`uploads/${newId()}.${ext}`, parsed.buf, {
            access: 'public',
            contentType: parsed.mime,
            addRandomSuffix: false,
            cacheControlMaxAge: 31536000,
          });
          return json(res, 201, { url: blob.url, publicId: blob.url });
        }
        const dataUrl = `data:${parsed.mime};base64,${parsed.buf.toString('base64')}`;
        return json(res, 201, { url: dataUrl, publicId: `demo-${newId()}` });
      }

      const store = await loadState();

      if (method === 'GET' && pathname === '/api/admin/overview') {
        return json(res, 200, {
          total: store.enquiries.length,
          fresh: store.enquiries.filter((e) => e.status === 'New').length,
          followUps: store.enquiries.filter((e) => e.status === 'Follow-up').length,
          courses: store.courses.length,
          published: store.results.filter((r) => r.published).length,
          faculty: store.faculty.length,
          recent: store.enquiries.slice(0, 5),
        });
      }

      if (method === 'PUT' && pathname === '/api/admin/settings') {
        const body = await readBody(req);
        store.settings = { ...store.settings, ...body };
        await saveState(store);
        return json(res, 200, store.settings);
      }

      if (method === 'GET' && pathname === '/api/admin/enquiries') {
        const search = (url.searchParams.get('search') || '').trim().toLowerCase();
        const standard = Number(url.searchParams.get('standard') || 0);
        const status = url.searchParams.get('status') || '';
        const from = url.searchParams.get('from') || '';
        const to = url.searchParams.get('to') || '';
        const page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const filtered = store.enquiries.filter((e) => {
          if (standard && e.standard !== standard) return false;
          if (status && e.status !== status) return false;
          if (from && e.createdAt < `${from}T00:00:00+05:30`) return false;
          if (to && e.createdAt > `${to}T23:59:59.999+05:30`) return false;
          if (search) {
            const hay = [e.enquiryId, e.studentName, e.parentName, e.name, e.mobile].filter(Boolean).join(' ').toLowerCase();
            if (!hay.includes(search)) return false;
          }
          return true;
        });
        const pages = Math.max(1, Math.ceil(filtered.length / 20));
        return json(res, 200, { items: filtered.slice((page - 1) * 20, page * 20), total: filtered.length, pages });
      }

      const enquiryMatch = pathname.match(/^\/api\/admin\/enquiries\/([^/]+)$/);
      if (enquiryMatch) {
        const idx = store.enquiries.findIndex((e) => e._id === enquiryMatch[1]);
        if (idx === -1) return json(res, 404, { error: 'Enquiry not found' });
        if (method === 'PATCH') {
          const b = await readBody(req);
          if (b?.status && STATUSES.includes(b.status)) store.enquiries[idx].status = b.status;
          if (typeof b?.note === 'string' && b.note.trim()) {
            store.enquiries[idx].notes.push({ _id: newId(), text: b.note.trim(), by: session.email, at: new Date().toISOString() });
          }
          await saveState(store);
          return json(res, 200, store.enquiries[idx]);
        }
        if (method === 'DELETE') {
          store.enquiries.splice(idx, 1);
          await saveState(store);
          return json(res, 200, { ok: true });
        }
      }

      if (method === 'POST' && pathname === '/api/admin/results-bulk') {
        const b = await readBody(req);
        const ids = new Set(Array.isArray(b?.ids) ? b.ids : []);
        if (b?.action === 'publish') {
          if (!b?.consent) return json(res, 400, { error: 'Confirm parental consent before publishing.' });
          for (const r of store.results) {
            if (ids.has(r._id)) {
              r.published = true;
              r.consent = true;
              if (b.year) r.year = String(b.year);
            }
          }
        } else if (b?.action === 'unpublish') {
          for (const r of store.results) if (ids.has(r._id)) r.published = false;
        }
        await saveState(store);
        return json(res, 200, { ok: true });
      }

      const resMatch = pathname.match(/^\/api\/admin\/(courses|results|faculty|gallery|testimonials)(?:\/([^/]+))?$/);
      if (resMatch) {
        const [, kind, id] = resMatch;
        const list = store[kind];
        const imgKey = kind === 'gallery' ? 'image' : 'photo';
        if (!id && method === 'GET') return json(res, 200, list);
        if (!id && method === 'POST') {
          const body = await readBody(req);
          const doc = { _id: newId(), ...body };
          list.unshift(doc);
          await saveState(store);
          return json(res, 201, doc);
        }
        if (id) {
          const idx = list.findIndex((x) => x._id === id);
          if (idx === -1) return json(res, 404, { error: 'Not found' });
          if (method === 'PUT') {
            const oldUrl = list[idx]?.[imgKey]?.publicId;
            const body = await readBody(req);
            list[idx] = { ...list[idx], ...body, _id: id };
            await saveState(store);
            const newUrl = list[idx]?.[imgKey]?.publicId;
            if (oldUrl && oldUrl !== newUrl) await removeBlobUrl(oldUrl);
            return json(res, 200, list[idx]);
          }
          if (method === 'DELETE') {
            const oldUrl = list[idx]?.[imgKey]?.publicId;
            list.splice(idx, 1);
            await saveState(store);
            if (oldUrl) await removeBlobUrl(oldUrl);
            return json(res, 200, { ok: true });
          }
        }
      }
    }

    return json(res, 404, { error: 'Not found' });
  } catch (err) {
    console.error('API error:', err);
    return json(res, 500, { error: 'Something went wrong. Please try again.' });
  }
}
