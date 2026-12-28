import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { adminApi } from './admin.js';
import { CLIENT_DIST, env, UPLOAD_DIR } from './config.js';
import { publicApi } from './public.js';
import { renderHead, robots, sitemap } from './seo.js';
import { errorHandler, notFound } from './util.js';

export const app = express();
app.set('trust proxy', env.trustProxy);
app.use(helmet({
  contentSecurityPolicy: { directives: {
    'img-src': ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com'],
    'frame-src': ['https://www.google.com', 'https://maps.google.com'],
    'upgrade-insecure-requests': env.prod ? [] : null,
  } },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));
app.use(compression());
app.use(express.json({ limit: '50kb' }));
app.use(cookieParser());

app.use('/api/admin', (_q, res, next) => { res.set('Cache-Control', 'no-store'); next(); }, adminApi);
app.use('/api', publicApi);
app.use('/api', notFound);

app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '30d', immutable: true }), notFound);
app.get('/sitemap.xml', sitemap);
app.get('/robots.txt', robots);

if (existsSync(path.join(CLIENT_DIST, 'index.html'))) {
  const html = readFileSync(path.join(CLIENT_DIST, 'index.html'), 'utf8');
  app.use('/assets', express.static(path.join(CLIENT_DIST, 'assets'), { maxAge: '1y', immutable: true }), notFound);
  app.use(express.static(CLIENT_DIST, { index: false, maxAge: '1d' }));
  app.get('/{*splat}', async (req, res) => {
    const page = await renderHead(html, req.path.replace(/(.)\/$/, '$1'));
    res.status(page.status).type('html').send(page.html);
  });
}
app.use(errorHandler);
