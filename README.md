# Sahyadri Coaching Classes website

Public website and admin dashboard (`/admin`). One Node server serves the API and the built React site.

    client/   React + Vite + TypeScript + Tailwind   (src/pages, src/admin, src/components)
    server/   Express + TypeScript + Mongoose        (src/models, public, admin, images, seo, seed)
    tests/    end-to-end checks

## Run on your computer
Needs Node 22+ and MongoDB (local, or a free MongoDB Atlas cluster).

    npm run install:all
    cp server/.env.example server/.env     # set MONGODB_URI and JWT_SECRET
                                           # for local use: NODE_ENV=development, SITE_URL=http://localhost:5000
    npm run build
    npm run seed                           # once: classes, faculty, draft results
    npm run create-admin                   # uses ADMIN_EMAIL / ADMIN_PASSWORD from server/.env
    npm start                              # http://localhost:5000

While editing code: `npm run dev` inside `server/` and inside `client/` (site on http://localhost:5173).

## Deploy (Render, Railway or a VPS)
1. MongoDB Atlas: create a cluster and a database user, allow your host's IP, copy the connection string.
2. Cloudinary: create an account and copy the cloud name, API key and secret. **Required on Render/Railway**, because their disks are wiped on redeploy.
3. Host settings: build `npm run install:all && npm run build`, start `npm start`.
4. Set the variables from `server/.env.example`. `NODE_ENV=production`, `SITE_URL=https://your-domain`, `TRUST_PROXY=1`. HTTPS is required (the login cookie is HTTPS-only in production).
5. Seed and create the admin once, from your computer with `server/.env` pointing at the Atlas database **and the Cloudinary keys set** (otherwise photo links will point to files that exist only on your computer).
6. Remove `ADMIN_PASSWORD` from the environment afterwards.

On a VPS, run with a process manager (pm2 or systemd) behind Nginx or Caddy.

## Admin accounts
`npm run create-admin` creates an admin. Running it again with the same email resets the password and signs out old sessions. There is one role (full access).

## Backups
- Database: enable Atlas backups, or weekly `mongodump --uri "$MONGODB_URI" --out backup-YYYY-MM-DD`.
- Images: Cloudinary's backup option, or copy `server/uploads/` if using local storage.
- Keep backups private: they contain parents' phone numbers. Delete old enquiries you no longer need.

## Tests
Use a throwaway database only: the test creates, publishes and deletes records.
Freshly seed it, create a test admin, start the server, then:

    pip install playwright pillow && playwright install chromium
    BASE=http://localhost:5000 ADMIN_EMAIL=... ADMIN_PASSWORD=... python3 tests/e2e.py

## Before going live
- [ ] Check all 40 draft results (names, percentages) against marksheets; enter the exam year; get parental consent; publish.
- [ ] Add subject-wise marks if wanted (unreadable on the poster).
- [ ] Confirm teacher names, qualifications; add subjects and experience.
- [ ] Confirm the WhatsApp number (assumed 7709571478).
- [ ] Confirm the map pin, add opening hours, email and social links.
- [ ] Confirm Marathi is taught (the poster lists only English, Maths, Science).
- [ ] Confirm the demo class is free, and review the site text, Privacy Policy and Terms.
- [ ] Add a classroom photo (Website Settings) and gallery photos.
- [ ] Replace poster crops with original photos (the crops look soft).
- [ ] Set up email alerts (SMTP_* variables), if wanted. Without them, new enquiries show in the dashboard only.
- [ ] Submit `/sitemap.xml` in Google Search Console and create a Google Business Profile.
