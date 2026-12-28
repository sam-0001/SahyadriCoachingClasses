import { LogOut, Menu } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Status, useSettings } from '../components/ui';
import { api, useApi, useTitle } from '../lib';
import Enquiries, { Badge } from './Enquiries';
import Resource from './Resource';
import SettingsPage from './Settings';

const MENU = [['', 'Overview'], ['enquiries', 'Enquiries'], ['courses', 'Courses'], ['results', 'Results'], ['faculty', 'Faculty'], ['gallery', 'Gallery'], ['testimonials', 'Testimonials'], ['settings', 'Website Settings']];

function Login({ onDone }: { onDone: () => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError('');
    try { await api('/admin/login', 'POST', Object.fromEntries(new FormData(e.currentTarget))); onDone(); }
    catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }
  return (
    <main className="grid min-h-screen place-items-center p-5">
      <form onSubmit={submit} className="w-full max-w-sm border-t-4 border-forest bg-white p-8">
        <img src="/logo-160.webp" alt="Sahyadri Coaching Classes" width={90} height={89} className="mx-auto" />
        <h1 className="mt-4 text-center text-xl font-bold">Admin sign in</h1>
        <label className="label mt-6">Email<input className="field" name="email" type="email" autoComplete="username" required /></label>
        <label className="label mt-4">Password<input className="field" name="password" type="password" autoComplete="current-password" required /></label>
        {error && <p role="alert" className="mt-4 font-semibold text-burgundy">{error}</p>}
        <button className="btn-green mt-6 w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <Link to="/" className="link mt-5 text-sm">Back to website</Link>
      </form>
    </main>
  );
}

function Overview() {
  const q = useApi<any>('/admin/overview');
  const cards = [['Total enquiries', 'total', 'enquiries'], ['New enquiries', 'fresh', 'enquiries?status=New'], ['Pending follow-ups', 'followUps', 'enquiries?status=Follow-up'], ['Total courses', 'courses', 'courses'], ['Published results', 'published', 'results'], ['Faculty members', 'faculty', 'faculty']];
  return (
    <Status {...q}>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">{cards.map(([label, key, to]) => <Link key={key} to={`/admin/${to}`} className="border border-line bg-white p-5 hover:border-forest"><p className="text-3xl font-extrabold text-deep">{q.data?.[key]}</p><p className="text-sm">{label}</p></Link>)}</div>
      <h2 className="mt-10 mb-3 text-lg font-bold">Recent enquiries</h2>
      <ul className="bg-white">{q.data?.recent.map((e: any) => <li key={e._id} className="flex flex-wrap items-center gap-3 border-b border-line p-3"><span className="grow"><b>{e.studentName || e.name}</b> <span className="text-sm text-ink/60">{e.enquiryId}</span></span><Badge status={e.status} /></li>)}
        {q.data?.recent.length === 0 && <li className="p-4">No enquiries yet.</li>}</ul>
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
  const check = () => { setError(''); api('/admin/me').then((d) => setEmail(d.email), (e) => (e.status === 401 ? setEmail(null) : setError(e.message))); };
  useEffect(check, [pathname]);
  useEffect(() => setMenu(false), [pathname]);

  if (error) return <p role="alert" className="p-6">{error} <button className="link" onClick={check}>Try again</button></p>;
  if (email === undefined) return <p className="p-6">Loading…</p>;
  if (email === null) return <Login onDone={check} />;

  const title = MENU.find(([p]) => pathname.replace(/\/$/, '') === `/admin${p && `/${p}`}`)?.[1] ?? 'Admin';
  return (
    <div className="min-h-screen bg-soft md:grid md:grid-cols-[14rem_1fr]">
      <aside className="bg-deep text-white md:min-h-screen">
        <div className="flex items-center justify-between p-4"><b>{s.instituteName}</b><button className="p-2 md:hidden" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><Menu /></button></div>
        <nav className={`${menu ? 'block' : 'hidden'} pb-4 md:sticky md:top-0 md:block`}>
          {MENU.map(([p, l]) => <NavLink key={p} to={`/admin${p && `/${p}`}`} end className={({ isActive }) => `block px-4 py-3 text-sm font-semibold ${isActive ? 'bg-forest' : 'hover:bg-white/10'}`}>{l}</NavLink>)}
          <a href="/" target="_blank" className="block px-4 py-3 text-sm text-white/75">View website</a>
          <button className="flex items-center gap-2 px-4 py-3 text-sm" onClick={async () => { await api('/admin/logout', 'POST').catch(() => {}); setEmail(null); }}><LogOut size={16} />Log out</button>
          <p className="truncate px-4 pt-2 text-xs text-white/60">{email}</p>
        </nav>
      </aside>
      <main className="min-w-0 p-4 md:p-8">
        <h1 className="mb-6 text-2xl font-bold">{title}</h1>
        <Routes>
          <Route index element={<Overview />} />
          <Route path="enquiries" element={<Enquiries />} />
          {['courses', 'results', 'faculty', 'gallery', 'testimonials'].map((r) => <Route key={r} path={r} element={<Resource key={r} type={r} />} />)}
          <Route path="settings" element={<SettingsPage reloadSite={reloadSite} />} />
          <Route path="*" element={<Link className="link" to="/admin">Go to overview</Link>} />
        </Routes>
      </main>
    </div>
  );
}
