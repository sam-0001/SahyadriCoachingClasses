import { ChevronDown, Menu, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { prettyPhone, tel, useApi, wa, type Course } from '../lib';
import { useSettings } from './ui';

const NAV = [['/', 'Home'], ['/about', 'About Us'], ['/courses', 'Courses'], ['/results', 'Results'], ['/faculty', 'Faculty'], ['/gallery', 'Gallery'], ['/contact', 'Contact']];

function Brand() {
  const s = useSettings();
  return (
    <Link to="/" className="flex items-center gap-3" aria-label={`${s.instituteName}, home`}>
      <img src={s.logoUrl === '/logo.webp' ? '/logo-160.webp' : s.logoUrl} alt="" width={62} height={61} className="h-[61px] w-auto" />
      <span className="hidden leading-tight sm:block xl:hidden"><b className="block text-deep">{s.instituteName}</b><span className="text-xs">Jamner</span></span>
    </Link>
  );
}

function Header({ courses }: { courses: Course[] }) {
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); setDrop(false); }, [pathname]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && (setOpen(false), setDrop(false));
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);
  const cls = ({ isActive }: { isActive: boolean }) => `py-2 text-sm font-semibold border-b-2 ${isActive ? 'border-burgundy text-deep' : 'border-transparent hover:border-forest/40'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="wrap flex h-[76px] items-center justify-between gap-4">
        <Brand />
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          {NAV.map(([to, label]) => to !== '/courses' ? <NavLink key={to} to={to} className={cls}>{label}</NavLink> : (
            <div key={to} className="relative flex items-center" onMouseEnter={() => setDrop(true)} onMouseLeave={() => setDrop(false)}
              onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setDrop(false)}>
              <NavLink to={to} className={cls}>{label}</NavLink>
              <button aria-label="Show classes" aria-expanded={drop} onClick={() => setDrop((v) => !v)} className="p-1"><ChevronDown size={14} /></button>
              {drop && (
                <ul className="absolute left-0 top-full w-44 border border-line bg-white py-1 shadow-lg">
                  {courses.map((c) => <li key={c._id}><Link className="block px-4 py-2 text-sm hover:bg-soft" to={`/courses/${c.slug}`}>{c.title}</Link></li>)}
                </ul>
              )}
            </div>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/book-demo" className="btn-primary !min-h-11 !px-4">Book a Free Demo</Link>
          <button className="p-2.5 lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobile" className="max-h-[calc(100dvh-76px)] overflow-y-auto border-t border-line bg-white lg:hidden">
          <ul className="wrap py-3">
            {NAV.map(([to, label]) => (
              <li key={to} className="border-b border-line/70">
                <NavLink to={to} className="block py-3.5 font-bold">{label}</NavLink>
                {to === '/courses' && <div className="grid grid-cols-3 gap-2 pb-3">{courses.map((c) => <Link key={c._id} to={`/courses/${c.slug}`} className="border border-line py-2.5 text-center text-sm">{c.title}</Link>)}</div>}
              </li>
            ))}
            <li><Link to="/faqs" className="block py-3.5 font-bold">FAQs</Link></li>
          </ul>
        </nav>
      )}
    </header>
  );
}

function Footer({ courses }: { courses: Course[] }) {
  const s = useSettings();
  const social = ([['Facebook', s.facebook], ['Instagram', s.instagram], ['YouTube', s.youtube]] as const).filter(([, u]) => u);
  const item = 'inline-block py-1 text-white/80 hover:text-white hover:underline';
  return (
    <footer className="bg-deep text-sm text-white">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <span className="inline-block rounded-full bg-white p-1"><img src={s.logoUrl} alt={`${s.instituteName} logo`} loading="lazy" width={128} height={126} className="w-32" /></span>
          <p className="mt-4 text-lg font-bold">{s.instituteName}</p>
          <p lang="mr" className="text-base text-white/85">ज्ञानं परमं ध्येयम्</p>
        </div>
        <nav aria-label="Quick links"><h2 className="mb-3 font-bold !text-white">Quick links</h2>
          <ul>{[...NAV, ['/book-demo', 'Book a Demo'], ['/faqs', 'FAQs']].map(([to, l]) => <li key={to}><Link className={item} to={to}>{l}</Link></li>)}</ul></nav>
        <nav aria-label="Courses"><h2 className="mb-3 font-bold !text-white">Courses</h2>
          <ul>{courses.map((c) => <li key={c._id}><Link className={item} to={`/courses/${c.slug}`}>{c.title}</Link></li>)}</ul></nav>
        <div><h2 className="mb-3 font-bold !text-white">Contact</h2>
          <address className="not-italic text-white/80">{s.address}</address>
          <ul className="mt-3">{s.phones.map((p) => <li key={p}><a className={item} href={tel(p)}>+91 {prettyPhone(p)}</a></li>)}
            {s.email && <li><a className={item} href={`mailto:${s.email}`}>{s.email}</a></li>}
            {s.whatsapp && <li><a className={item} href={wa(s.whatsapp)} target="_blank" rel="noreferrer">Message us on WhatsApp</a></li>}</ul>
          {social.length > 0 && <ul className="mt-3 flex gap-4">{social.map(([n, u]) => <li key={n}><a className={item} href={u} target="_blank" rel="noreferrer">{n}</a></li>)}</ul>}
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-wrap justify-between gap-3 py-5 text-white/70">
          <p>© Sahyadri Coaching Classes. All Rights Reserved.</p>
          <p className="flex gap-5"><Link to="/privacy-policy" className="hover:underline">Privacy Policy</Link><Link to="/terms" className="hover:underline">Terms & Conditions</Link></p>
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
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
      <Header courses={courses} />
      <main id="main" className="min-h-[70vh]"><Outlet /></main>
      <Footer courses={courses} />
      {s.phones[0] && !['/book-demo', '/contact'].includes(pathname) && (
        <div className="sticky bottom-0 z-30 grid grid-cols-2 border-t border-line bg-white md:hidden">
          <a href={tel(s.phones[0])} className="flex items-center justify-center gap-2 py-3.5 text-sm font-bold text-deep"><Phone size={16} /> Call</a>
          <Link to="/book-demo" className="bg-forest py-3.5 text-center text-sm font-bold text-white">Book Demo</Link>
        </div>
      )}
    </>
  );
}
