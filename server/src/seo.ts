import type { RequestHandler } from 'express';
import { env } from './config.js';
import { Course, getSettings } from './models.js';

const SITE = 'Sahyadri Coaching Classes, Jamner';
export const PAGES: Record<string, [string, string]> = {
  '/': ['Coaching Classes in Jamner for 5th to 10th', 'Sahyadri Coaching Classes, Jamner: Marathi and Semi-English medium coaching for Classes 5th to 10th, with concept-based teaching and individual attention.'],
  '/about': ['About Us', 'How Sahyadri Coaching Classes in Jamner teaches: fundamentals first, personal attention and regular review.'],
  '/courses': ['Courses for Classes 5th to 10th', 'Foundation, Academic Excellence and SSC Board Preparation programmes at Sahyadri Coaching Classes, Jamner.'],
  '/results': ['Results & Achievements', 'Examination results of students of Sahyadri Coaching Classes, Jamner.'],
  '/faculty': ['Our Faculty', 'Meet the teachers of Sahyadri Coaching Classes, Jamner.'],
  '/gallery': ['Gallery', 'Photographs from Sahyadri Coaching Classes, Jamner.'],
  '/book-demo': ['Book a Free Demo Class', 'Book a free demo class at Sahyadri Coaching Classes, Jamner, for Classes 5th to 10th.'],
  '/contact': ['Contact Us', 'Address, phone numbers and directions for Sahyadri Coaching Classes, near the Bus Stand, Jamner.'],
  '/faqs': ['FAQs', 'Common questions about classes, mediums, subjects and demo bookings.'],
  '/privacy-policy': ['Privacy Policy', 'How Sahyadri Coaching Classes handles the information you share.'],
  '/terms': ['Terms & Conditions', 'Terms of use of the Sahyadri Coaching Classes website.'],
};

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export const sitemap: RequestHandler = async (_q, res) => {
  const courses = await Course.find({ visible: true }).select('slug').lean();
  const urls = [...Object.keys(PAGES), ...courses.map((c) => `/courses/${c.slug}`)];
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${esc(env.siteUrl + u)}</loc></url>`).join('')}</urlset>`);
};

export const robots: RequestHandler = (_q, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\n\nSitemap: ${env.siteUrl}/sitemap.xml\n`);
};

/** Adds per-page title, description, Open Graph tags and structured data to the HTML, for crawlers and link previews. */
export async function renderHead(html: string, path: string) {
  const s = (await getSettings()) as any;
  let meta = PAGES[path];
  let status = 200;
  if (!meta && path.startsWith('/courses/')) {
    const c = await Course.findOne({ slug: path.slice(9), visible: true }).lean();
    if (c) meta = [c.title, c.summary || `${c.title} at ${SITE}.`];
  }
  if (path === '/admin' || path.startsWith('/admin/')) meta = ['Admin', 'Administration'];
  if (!meta) { meta = ['Page not found', 'This page does not exist.']; status = 404; }
  const [title, desc] = meta;
  const full = `${title} | ${SITE}`;
  const ld = {
    '@context': 'https://schema.org', '@type': ['EducationalOrganization', 'LocalBusiness'],
    name: s.instituteName, alternateName: 'सह्याद्री कोचिंग क्लासेस', url: env.siteUrl, logo: env.siteUrl + s.logoUrl, image: env.siteUrl + s.logoUrl,
    telephone: s.phones.map((p: string) => `+91${p}`), ...(s.email && { email: s.email }),
    address: { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: 'Jamner', addressRegion: 'Maharashtra', addressCountry: 'IN' },
    sameAs: [s.facebook, s.instagram, s.youtube].filter(Boolean),
  };
  const tags = [
    `<meta name="description" content="${esc(desc)}">`,
    `<link rel="canonical" href="${esc(env.siteUrl + path)}">`,
    `<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(SITE)}">`,
    `<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:url" content="${esc(env.siteUrl + path)}"><meta property="og:image" content="${esc(env.siteUrl + '/logo.webp')}">`,
    status === 404 || path.startsWith('/admin') ? '<meta name="robots" content="noindex">' : '',
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
  ].join('');
  return { status, html: html.replace(/<title>.*<\/title>/, () => `<title>${esc(full)}</title>${tags}`) };
}
