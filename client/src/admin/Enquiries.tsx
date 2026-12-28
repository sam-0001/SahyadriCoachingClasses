import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Status } from '../components/ui';
import { api, tel, useApi, wa } from '../lib';

const STATUSES = ['New', 'Contacted', 'Follow-up', 'Demo Scheduled', 'Converted', 'Closed'];
const when = (d: string) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });
export const Badge = ({ status }: { status: string }) => {
  const tone =
    status === 'New'
      ? 'border-burgundy/40 bg-burgundy/10 text-burgundy'
      : status === 'Converted'
        ? 'border-forest bg-forest text-white'
        : status === 'Follow-up' || status === 'Demo Scheduled'
          ? 'border-navy/30 bg-navy/10 text-navy'
          : 'border-line bg-soft text-ink/80';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${tone}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {status}
    </span>
  );
};

function Detail({ e, onChange }: { e: any; onChange: () => void }) {
  const [error, setError] = useState('');
  const run = async (fn: () => Promise<unknown>) => { setError(''); try { await fn(); onChange(); } catch (x) { setError((x as Error).message); } };
  const patch = (body: object) => api(`/admin/enquiries/${e._id}`, 'PATCH', body);
  const rows = [['Reference', e.enquiryId], ['Type', e.type === 'demo' ? 'Demo class' : 'Contact'], ['Student', e.studentName], ['Parent/Guardian', e.parentName], ['Name', e.name], ['Standard', e.standard], ['Medium', e.medium], ['Subject', e.subject], ['Demo date', e.demoDate], ['Message', e.message], ['Received', when(e.createdAt)]].filter(([, v]) => v);
  function addNote(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    run(async () => { await patch({ note: new FormData(form).get('note') }); form.reset(); });
  }
  return (
    <div className="border-t border-line bg-ivory p-4">
      <dl className="grid gap-x-8 sm:grid-cols-2">{rows.map(([k, v]) => <div key={k} className="py-1.5"><dt className="text-xs text-ink/60">{k}</dt><dd className="break-words whitespace-pre-line">{v}</dd></div>)}</dl>
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <a className="btn-line" href={tel(e.mobile)}>Call {e.mobile}</a>
        <a className="btn-line" href={wa(e.mobile, 'Hello, this is Sahyadri Coaching Classes regarding your enquiry.')} target="_blank" rel="noreferrer">WhatsApp</a>
        <label className="label">Status<select className="field !mt-1" value={e.status} onChange={(x) => run(() => patch({ status: x.target.value }))}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <button className="btn-line" onClick={() => run(() => patch({ status: 'Contacted' }))}>Mark contacted</button>
        <button className="btn-green" onClick={() => run(() => patch({ status: 'Converted' }))}>Mark admission completed</button>
        <button className="btn text-burgundy" onClick={() => confirm('Delete this enquiry permanently?') && run(() => api(`/admin/enquiries/${e._id}`, 'DELETE'))}>Delete</button>
      </div>
      <h3 className="mt-5 font-bold">Internal notes</h3>
      <ul>{e.notes.map((n: any) => <li key={n._id} className="border-b border-line py-2 text-sm"><p className="whitespace-pre-line">{n.text}</p><p className="text-xs text-ink/60">{n.by}, {when(n.at)}</p></li>)}</ul>
      <form onSubmit={addNote} className="mt-2 flex flex-col gap-2 sm:flex-row"><label className="grow"><span className="sr-only">New note</span><input name="note" className="field !mt-0" required maxLength={1000} placeholder="Add a note" /></label><button className="btn-green">Add note</button></form>
      {error && <p role="alert" className="mt-2 text-burgundy">{error}</p>}
    </div>
  );
}

export default function Enquiries() {
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState('');
  const q = useApi<{ items: any[]; total: number; pages: number }>(`/admin/enquiries?${params}`);
  const page = Number(params.get('page') || 1);
  const set = (k: string, v: string) => setParams((p) => { v ? p.set(k, v) : p.delete(k); if (k !== 'page') p.delete('page'); return p; }, { replace: true });
  const field = (k: string, label: string, type = 'text') => <label className="label">{label}<input className="field" type={type} value={params.get(k) ?? ''} onChange={(e) => set(k, e.target.value)} /></label>;
  const select = (k: string, label: string, options: (string | number)[]) => <label className="label">{label}<select className="field" value={params.get(k) ?? ''} onChange={(e) => set(k, e.target.value)}><option value="">All</option>{options.map((o) => <option key={o}>{o}</option>)}</select></label>;
  return (
    <>
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-5">{field('search', 'Search')}{select('standard', 'Class', [5, 6, 7, 8, 9, 10])}{select('status', 'Status', STATUSES)}{field('from', 'From', 'date')}{field('to', 'To', 'date')}</div>
      <Status {...q}>
        <p className="mb-2 text-sm">{q.data?.total} enquiries</p>
        <ul className="card divide-y divide-line overflow-hidden">
          {q.data?.items.map((e) => (
            <li key={e._id} className="border-b border-line">
              <button className="flex w-full flex-wrap items-center gap-3 p-4 text-left transition-colors hover:bg-soft/70" aria-expanded={open === e._id} onClick={() => setOpen(open === e._id ? '' : e._id)}>
                <span className="grow"><b>{e.studentName || e.name}</b>{e.standard && ` · ${e.standard}th`} · {e.mobile}<span className="block text-xs text-ink/60">{e.enquiryId} · {when(e.createdAt)}</span></span><Badge status={e.status} />
              </button>
              {open === e._id && <Detail e={e} onChange={q.reload} />}
            </li>
          ))}
          {q.data?.items.length === 0 && <li className="p-5">No enquiries match.</li>}
        </ul>
        {q.data && q.data.pages > 1 && <div className="mt-4 flex items-center gap-3"><button className="btn-line" disabled={page <= 1} onClick={() => set('page', String(page - 1))}>Previous</button>Page {page} of {q.data.pages}<button className="btn-line" disabled={page >= q.data.pages} onClick={() => set('page', String(page + 1))}>Next</button></div>}
      </Status>
    </>
  );
}
