import { ChevronDown, Menu, MessageCircle, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { prettyPhone, tel, useApi, wa, type Course } from '../lib';
import { useSettings } from './ui';

const NAV = [
  ['/', 'Home'],
  ['/about', 'About Us'],
  ['/courses', 'Courses'],
  ['/results', 'Results'],
  ['/faculty', 'Faculty'],
  ['/gallery', 'Gallery'],
  ['/contact', 'Contact'],
];

function Brand() {
  const s = useSettings();
  return (
    <Link to="/" className="group flex shrink-0 items-center gap-3 rounded-md py-1" aria-label={`${s.instituteName}, home`}>
      <img
        src={s.logoUrl === '/logo.webp' ? '/logo-160.webp' : s.logoUrl}
        alt=""
        width={52}
        height={51}
        className="h-[51px] w-auto transition-transform duration-200 group-hover:scale-[1.03]"
      />
      <span className="leading-tight">
        <b className="block text-[0.95rem] font-extrabold text-deep sm:text-base">{s.instituteName}</b>
        <span className="text-xs font-semibold text-ink/60">Jamner · Classes 5th–10th</span>
      </span>
    </Link>
  );
}

function Header({ courses }: { courses: Course[] }) {
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setOpen(false); setDrop(false); }, [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 8);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); setDrop(false); }
    };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);

  const cls = ({ isActive }: { isActive: boolean }) =>
    `relative py-2 text-sm font-semibold transition-colors duration-150 ${
      isActive
        ? 'text-deep after:absolute after:inset-x-0 after:bottom-0 after:h-[2.5px] after:rounded-full after:bg-burgundy'
        : 'text-ink/80 hover:text-deep'
    }`;

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-white/95 backdrop-blur-md transition-all duration-200 ${
        scrolled ? 'border-line shadow-[0_6px_20px_-14px_rgba(23,61,41,0.3)]' : 'border-line/80'
      }`}
    >
      <div className="wrap flex h-[76px] items-center justify-between gap-4">
        <Brand />
        <nav aria-label="Main" className="hidden items-center gap-5 lg:flex">
          {NAV.map(([to, label]) =>
            to !== '/courses' ? (
              <NavLink key={to} to={to} className={cls}>{label}</NavLink>
            ) : (
              <div
                key={to}
                className="relative flex items-center"
                onMouseEnter={() => setDrop(true)}
                onMouseLeave={() => setDrop(false)}
                onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setDrop(false)}
              >
                <NavLink to={to} className={cls}>{label}</NavLink>
                <button
                  type="button"
                  aria-label="Show classes"
                  aria-expanded={drop}
                  aria-haspopup="true"
                  onClick={() => setDrop((v) => !v)}
                  className="ml-0.5 inline-flex h-9 w-9 items-center justify-center rounded-md text-ink/75 transition-colors hover:bg-soft hover:text-deep"
                >
                  <ChevronDown size={15} className={`transition-transform duration-200 ${drop ? 'rotate-180' : ''}`} aria-hidden />
                </button>
                {drop && (
                  <ul
                    role="menu"
                    className="absolute left-0 top-full mt-1 w-52 overflow-hidden rounded-md border border-line bg-white py-1.5 shadow-[0_14px_32px_-12px_rgba(23,61,41,0.22)]"
                  >
                    {courses.map((c) => (
                      <li key={c._id} role="none">
                        <Link
                          role="menuitem"
                          className="flex items-center justify-between px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-soft hover:text-deep"
                          to={`/courses/${c.slug}`}
                        >
                          <span>{c.title}</span>
                          <span className="rounded bg-forest/10 px-2 py-0.5 text-[11px] font-bold text-forest">
                            {c.programme === 'ssc' ? 'SSC' : c.standard}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ),
          )}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/book-demo" className="btn-primary !hidden !min-h-11 !px-5 sm:!inline-flex">
            Book Free Demo
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-line/80 text-deep transition-colors hover:bg-soft lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <>
          <div
            className="fixed inset-x-0 top-[76px] bottom-0 z-30 bg-deep/25 backdrop-blur-[1px] lg:hidden"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <nav
            aria-label="Mobile"
            className="relative z-40 max-h-[calc(100dvh-76px)] overflow-y-auto border-t border-line bg-white shadow-xl lg:hidden"
          >
            <ul className="wrap py-3">
              {NAV.map(([to, label]) => (
                <li key={to} className="border-b border-line/70">
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      `flex min-h-12 items-center justify-between py-2.5 text-base font-bold ${isActive ? 'text-burgundy' : 'text-deep'}`
                    }
                  >
                    {label}
                  </NavLink>
                  {to === '/courses' && courses.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 pb-3.5">
                      {courses.map((c) => (
                        <Link
                          key={c._id}
                          to={`/courses/${c.slug}`}
                          className="rounded-md border border-line bg-soft/60 py-2.5 text-center text-sm font-semibold text-deep transition-colors hover:border-forest hover:bg-white"
                        >
                          {c.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              ))}
              <li>
                <Link to="/faqs" className="flex min-h-12 items-center py-2.5 text-base font-bold text-deep">
                  FAQs
                </Link>
              </li>
              <li className="pt-3 pb-2">
                <Link to="/book-demo" className="btn-primary w-full">
                  Book a Free Demo Class
                </Link>
              </li>
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}

function Footer({ courses }: { courses: Course[] }) {
  const s = useSettings();
  const social = ([['Facebook', s.facebook], ['Instagram', s.instagram], ['YouTube', s.youtube]] as const).filter(([, u]) => u);
  const item = 'inline-flex min-h-9 items-center py-0.5 text-white/85 transition-colors hover:text-white hover:underline underline-offset-4';
  return (
    <footer className="surface-dark border-t-4 border-burgundy bg-deep text-sm text-white">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <span className="inline-flex rounded-full bg-white p-1.5 shadow-sm">
            <img src={s.logoUrl} alt={`${s.instituteName} logo`} loading="lazy" width={104} height={102} className="w-24 sm:w-28" />
          </span>
          <p className="mt-4 text-lg font-extrabold">{s.instituteName}</p>
          <p lang="mr" className="mt-0.5 text-base font-medium text-gold">ज्ञानं परमं ध्येयम्</p>
          <p className="mt-2 max-w-xs text-white/75">Conceptual coaching for Classes 5th to 10th in Marathi &amp; Semi-English medium, Jamner.</p>
        </div>
        <nav aria-label="Quick links">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.16em] !text-white/65">Quick links</h2>
          <ul>
            {[...NAV, ['/book-demo', 'Book a Demo'], ['/faqs', 'FAQs']].map(([to, l]) => (
              <li key={to}><Link className={item} to={to}>{l}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Courses">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.16em] !text-white/65">Courses</h2>
          <ul>
            {courses.map((c) => (
              <li key={c._id}><Link className={item} to={`/courses/${c.slug}`}>{c.title}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.16em] !text-white/65">Contact</h2>
          <address className="not-italic leading-relaxed text-white/85">{s.address}</address>
          <ul className="mt-3">
            {s.phones.map((p) => (
              <li key={p}><a className={item} href={tel(p)}>+91 {prettyPhone(p)}</a></li>
            ))}
            {s.email && <li><a className={item} href={`mailto:${s.email}`}>{s.email}</a></li>}
            {s.whatsapp && (
              <li>
                <a className={item} href={wa(s.whatsapp)} target="_blank" rel="noreferrer">
                  <MessageCircle size={15} className="mr-1.5" aria-hidden />
                  Message on WhatsApp
                </a>
              </li>
            )}
          </ul>
          {social.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-4">
              {social.map(([n, u]) => <li key={n}><a className={item} href={u} target="_blank" rel="noreferrer">{n}</a></li>)}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-5 text-white/75">
          <p>© {new Date().getFullYear()} {s.instituteName}. All Rights Reserved.</p>
          <p className="flex gap-5">
            <Link to="/privacy-policy" className="hover:text-white hover:underline underline-offset-4">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white hover:underline underline-offset-4">Terms &amp; Conditions</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const { data: courses = [] } = useApi<Course[]>('/courses');
  const s = useSettings();
  useEffect(() => { scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2.5 focus:font-bold focus:text-deep focus:shadow-lg"
      >
        Skip to content
      </a>
      <Header courses={courses} />
      <main id="main" className="min-h-[70vh]"><Outlet /></main>
      <Footer courses={courses} />
      {s.phones[0] && !['/book-demo', '/contact'].includes(pathname) && (
        <div className="sticky bottom-0 z-30 grid grid-cols-2 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_-10px_rgba(23,61,41,0.2)] backdrop-blur-md md:hidden">
          <a href={tel(s.phones[0])} className="flex min-h-13 items-center justify-center gap-2 text-sm font-bold text-deep active:bg-soft">
            <Phone size={16} aria-hidden /> Call Now
          </a>
          <Link to="/book-demo" className="flex min-h-13 items-center justify-center bg-burgundy text-center text-sm font-bold text-white active:bg-[#86181c]">
            Book Free Demo
          </Link>
        </div>
      )}
    </>
  );
}
