import {
  Award,
  BookOpen,
  CalendarClock,
  Eye,
  EyeOff,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageSquareQuote,
  Settings,
  Sparkles,
  Users,
  X,
  Image,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Status, useSettings } from '../components/ui';
import { api, useApi, useTitle } from '../lib';
import Enquiries, { Badge } from './Enquiries';
import Resource from './Resource';
import SettingsPage from './Settings';

const MENU = [
  ['', 'Overview', LayoutDashboard],
  ['enquiries', 'Enquiries', Inbox],
  ['courses', 'Courses', BookOpen],
  ['results', 'Results', Award],
  ['faculty', 'Faculty', Users],
  ['gallery', 'Gallery', Image],
  ['testimonials', 'Testimonials', MessageSquareQuote],
  ['settings', 'Website Settings', Settings],
] as const;

function Login({ onDone }: { onDone: () => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/admin/login', 'POST', Object.fromEntries(new FormData(e.currentTarget)));
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="grid min-h-dvh place-items-center bg-gradient-to-b from-ivory to-soft p-5">
      <form onSubmit={submit} className="card w-full max-w-sm border-t-4 border-t-forest p-8 shadow-lg">
        <img src="/logo-160.webp" alt="Sahyadri Coaching Classes" width={80} height={79} className="mx-auto" />
        <h1 className="mt-4 text-center text-xl font-extrabold text-deep">Admin sign in</h1>
        <p className="mt-1 text-center text-xs text-ink/60">Manage enquiries, courses, results &amp; faculty</p>
        <label className="label mt-6">
          Email
          <input className="field" name="email" type="email" autoComplete="username" required />
        </label>
        <label className="label mt-4">
          Password
          <div className="relative">
            <input className="field pr-11" name="password" type={showPw ? 'text' : 'password'} autoComplete="current-password" required />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
              className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-md text-ink/60 hover:bg-soft hover:text-deep"
            >
              {showPw ? <EyeOff size={17} aria-hidden /> : <Eye size={17} aria-hidden />}
            </button>
          </div>
        </label>
        {error && <p role="alert" className="mt-4 rounded-md bg-burgundy/[0.06] px-3 py-2 text-sm font-semibold text-burgundy">{error}</p>}
        <button className="btn-green mt-6 w-full" disabled={busy}>
          {busy && <Loader2 size={16} className="animate-spin" aria-hidden />}
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <div className="mt-5 text-center">
          <Link to="/" className="link text-sm">Back to website</Link>
        </div>
      </form>
    </main>
  );
}

function Overview() {
  const q = useApi<any>('/admin/overview');
  const cards = [
    ['Total enquiries', 'total', 'enquiries', Inbox, 'text-deep bg-soft'],
    ['New enquiries', 'fresh', 'enquiries?status=New', Sparkles, 'text-burgundy bg-burgundy/10'],
    ['Pending follow-ups', 'followUps', 'enquiries?status=Follow-up', CalendarClock, 'text-navy bg-navy/10'],
    ['Total courses', 'courses', 'courses', BookOpen, 'text-forest bg-forest/10'],
    ['Published results', 'published', 'results', Award, 'text-burgundy bg-burgundy/10'],
    ['Faculty members', 'faculty', 'faculty', Users, 'text-forest bg-forest/10'],
  ] as const;
  return (
    <Status {...q}>
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-3">
        {cards.map(([label, key, to, Icon, tone]) => (
          <Link key={key} to={`/admin/${to}`} className="card-interactive flex items-start justify-between gap-3 p-5">
            <div>
              <p className="text-3xl font-extrabold tracking-tight text-deep">{q.data?.[key]}</p>
              <p className="mt-1 text-sm font-medium text-ink/70">{label}</p>
            </div>
            <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${tone}`}>
              <Icon size={19} aria-hidden />
            </span>
          </Link>
        ))}
      </div>
      <h2 className="mt-10 mb-3 text-lg font-extrabold text-deep">Recent enquiries</h2>
      <ul className="card divide-y divide-line overflow-hidden">
        {q.data?.recent.map((e: any) => (
          <li key={e._id} className="flex flex-wrap items-center gap-3 p-4">
            <span className="grow">
              <b className="text-deep">{e.studentName || e.name}</b>{' '}
              <span className="font-mono text-xs text-ink/55">{e.enquiryId}</span>
            </span>
            <Badge status={e.status} />
          </li>
        ))}
        {q.data?.recent.length === 0 && (
          <li className="p-6 text-center text-sm text-ink/65">No enquiries yet. New demo and contact requests will appear here.</li>
        )}
      </ul>
    </Status>
  );
}

export default function Admin({ reloadSite }: { reloadSite: () => void }) {
  useTitle('Admin');
  const s = useSettings();
  const [email, setEmail] = useState<string | null>();
  const [error, setError] = useState('');
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  const check = () => {
    setError('');
    api('/admin/me').then((d) => setEmail(d.email), (e) => (e.status === 401 ? setEmail(null) : setError(e.message)));
  };
  useEffect(check, [pathname]);
  useEffect(() => setMenu(false), [pathname]);

  if (error) return <p role="alert" className="p-6">{error} <button className="link" onClick={check}>Try again</button></p>;
  if (email === undefined) return <p className="p-6 text-sm text-ink/70">Loading admin dashboard…</p>;
  if (email === null) return <Login onDone={check} />;

  const title = MENU.find(([p]) => pathname.replace(/\/$/, '') === `/admin${p && `/${p}`}`)?.[1] ?? 'Admin';
  return (
    <div className="min-h-dvh bg-soft md:grid md:grid-cols-[15.5rem_1fr]">
      <aside className="surface-dark bg-deep text-white md:min-h-dvh">
        <div className="flex items-center justify-between border-b border-white/10 p-4">
          <div className="min-w-0">
            <b className="block truncate text-sm font-extrabold">{s.instituteName}</b>
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gold">Admin Console</span>
          </div>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-white/10 md:hidden"
            aria-label={menu ? 'Close menu' : 'Open menu'}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
        <nav className={`${menu ? 'block' : 'hidden'} p-2.5 md:sticky md:top-0 md:block`}>
          {MENU.map(([p, l, Icon]) => (
            <NavLink
              key={p}
              to={`/admin${p && `/${p}`}`}
              end
              className={({ isActive }) =>
                `mb-0.5 flex min-h-11 items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  isActive ? 'bg-forest text-white shadow-xs' : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={17} aria-hidden />
              <span>{l}</span>
            </NavLink>
          ))}
          <div className="my-3 border-t border-white/10 pt-3">
            <a href="/" target="_blank" rel="noreferrer" className="flex min-h-10 items-center gap-3 rounded-md px-3.5 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-white">
              <ExternalLink size={16} aria-hidden />
              View website
            </a>
            <button
              type="button"
              className="flex min-h-10 w-full items-center gap-3 rounded-md px-3.5 py-2 text-left text-sm text-white/80 hover:bg-white/10 hover:text-white"
              onClick={async () => { await api('/admin/logout', 'POST').catch(() => {}); setEmail(null); }}
            >
              <LogOut size={16} aria-hidden />
              Log out
            </button>
            <p className="truncate px-3.5 pt-3 text-xs text-white/55">{email}</p>
          </div>
        </nav>
      </aside>
      <main className="min-w-0 p-4 md:p-8">
        <h1 className="mb-6 text-2xl font-extrabold text-deep">{title}</h1>
        <Routes>
          <Route index element={<Overview />} />
          <Route path="enquiries" element={<Enquiries />} />
          {['courses', 'results', 'faculty', 'gallery', 'testimonials'].map((r) => (
            <Route key={r} path={r} element={<Resource key={r} type={r} />} />
          ))}
          <Route path="settings" element={<SettingsPage reloadSite={reloadSite} />} />
          <Route path="*" element={<Link className="link" to="/admin">Go to overview</Link>} />
        </Routes>
      </main>
    </div>
  );
}
