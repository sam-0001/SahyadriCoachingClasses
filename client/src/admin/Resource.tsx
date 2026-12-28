import { ImagePlus } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Status, useSettings } from '../components/ui';
import { api, ApiError, useApi } from '../lib';
import ImageInput from './ImageInput';

type F = [key: string, label: string, type?: 'text' | 'area' | 'number' | 'check' | 'image' | 'list' | 'class' | 'programme' | 'category'];
const CONFIG: Record<string, { one: string; fields: F[]; blank: Record<string, unknown> }> = {
  courses: { one: 'course', fields: [['title', 'Title'], ['slug', 'Web address (e.g. class-5)'], ['standard', 'Class', 'class'], ['programme', 'Programme', 'programme'], ['summary', 'Short description'], ['description', 'Full description', 'area'], ['subjects', 'Subjects (comma separated)', 'list'], ['mediums', 'Mediums (comma separated)', 'list'], ['fees', 'Fees'], ['batchTimings', 'Batch timings', 'area'], ['duration', 'Duration'], ['order', 'Display order', 'number'], ['visible', 'Visible on website', 'check']],
    blank: { title: '', slug: '', standard: 5, programme: 'foundation', summary: '', description: '', subjects: [], mediums: ['Marathi', 'Semi-English'], fees: '', batchTimings: '', duration: '', order: 0, visible: true } },
  results: { one: 'result', fields: [['name', 'Student name'], ['standard', 'Class', 'class'], ['year', 'Examination year (e.g. 2026)'], ['marks', 'Marks (e.g. Maths 90, Science 88)'], ['percentage', 'Percentage', 'number'], ['photo', 'Student photograph', 'image'], ['consent', 'Parent has consented to publishing name, photo and marks', 'check'], ['published', 'Published on website', 'check'], ['adminNote', 'Private note', 'area']],
    blank: { name: '', standard: 10, year: '', marks: '', percentage: '', photo: { url: '', publicId: '' }, consent: false, published: false, adminNote: '' } },
  faculty: { one: 'teacher', fields: [['name', 'Name'], ['qualification', 'Qualification'], ['specialization', 'Subject specialisation'], ['experience', 'Teaching experience'], ['photo', 'Photograph', 'image'], ['order', 'Display order', 'number'], ['visible', 'Visible on website', 'check']],
    blank: { name: '', qualification: '', specialization: '', experience: '', photo: { url: '', publicId: '' }, order: 0, visible: true } },
  gallery: { one: 'photograph', fields: [['image', 'Image', 'image'], ['description', 'Description (used as alt text)'], ['category', 'Category', 'category'], ['visible', 'Visible on website', 'check']],
    blank: { image: { url: '', publicId: '' }, description: '', category: '', visible: true } },
  testimonials: { one: 'testimonial', fields: [['name', 'Student or parent name'], ['review', 'Review', 'area'], ['standard', 'Class', 'class'], ['photo', 'Photograph (optional)', 'image'], ['approved', 'Approved (genuine and verified)', 'check'], ['published', 'Published', 'check']],
    blank: { name: '', review: '', standard: 10, photo: { url: '', publicId: '' }, approved: false, published: false } },
};

function Editor({ type, record, done }: { type: string; record: any; done: (saved: boolean) => void }) {
  const { fields, one, blank } = CONFIG[type];
  const s = useSettings();
  const [v, setV] = useState<any>(() => Object.fromEntries(Object.entries(blank).map(([k, d]) => [k, record?.[k] ?? d])));
  const [error, setError] = useState<{ message: string; fields: Record<string, string> }>();
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  const set = (k: string, x: unknown) => setV((o: any) => ({ ...o, [k]: x }));

  async function save(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(undefined);
    const body = { ...v };
    for (const [k, , t] of fields) if (t === 'list') body[k] = String(body[k]).split(',').map((x) => x.trim()).filter(Boolean);
    try { await api(`/admin/${type}${record ? `/${record._id}` : ''}`, record ? 'PUT' : 'POST', body); done(true); }
    catch (x) { const a = x as ApiError; setError({ message: a.message, fields: a.fields }); }
    finally { setBusy(false); }
  }
  return (
    <dialog ref={ref} onClose={() => done(false)} className="card m-auto max-h-[92vh] w-[min(36rem,95vw)] p-6 shadow-2xl backdrop:bg-black/50">
      <form onSubmit={save} className="grid gap-4" noValidate>
        <h2 className="text-xl font-bold">{record ? 'Edit' : 'Add'} {one}</h2>
        {fields.map(([k, label, t = 'text']) => {
          const opts = t === 'class' ? [5, 6, 7, 8, 9, 10].map((n) => [n, `${n}th`]) : t === 'programme' ? [['foundation', 'Foundation (5–7)'], ['excellence', 'Academic Excellence (8–9)'], ['ssc', 'SSC Board (10)']] : t === 'category' ? [['', 'Select'], ...s.galleryCategories.map((c) => [c, c])] : null;
          return (
            <div key={k}>
              {t === 'image' ? <ImageInput label={label} value={v[k]} onChange={(x) => set(k, x)} />
                : t === 'check' ? <label className="flex items-start gap-3"><input type="checkbox" className="mt-1.5 h-4 w-4" checked={v[k]} onChange={(e) => set(k, e.target.checked)} />{label}</label>
                : <label className="label">{label}{opts ? <select className="field" value={v[k]} onChange={(e) => set(k, t === 'class' ? Number(e.target.value) : e.target.value)}>{opts.map(([val, l]) => <option key={val} value={val}>{l}</option>)}</select>
                  : t === 'area' ? <textarea className="field" rows={4} value={v[k]} onChange={(e) => set(k, e.target.value)} />
                  : <input className="field" type={t === 'number' ? 'number' : 'text'} step="any" value={v[k]} onChange={(e) => set(k, e.target.value)} />}</label>}
              {error?.fields?.[k] && <p className="text-sm font-semibold text-burgundy">{error.fields[k]}</p>}
            </div>
          );
        })}
        {error && <p role="alert" className="font-semibold text-burgundy">{error.message}</p>}
        <div className="flex justify-end gap-3"><button type="button" className="btn-line" onClick={() => done(false)}>Cancel</button><button className="btn-green" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div>
      </form>
    </dialog>
  );
}

export default function Resource({ type }: { type: string }) {
  const q = useApi<any[]>(`/admin/${type}`);
  const [editing, setEditing] = useState<any>();
  const [picked, setPicked] = useState<string[]>([]);
  const [year, setYear] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const run = async (fn: () => Promise<unknown>) => { setError(''); try { await fn(); setPicked([]); setConsent(false); q.reload(); } catch (e) { setError((e as Error).message); } };
  const isResults = type === 'results';
  return (
    <>
      <button className="btn-green mb-5" onClick={() => setEditing(null)}>Add {CONFIG[type].one}</button>
      {isResults && (
        <div className="card mb-5 p-4">
          <p className="text-sm">Click <b>Edit</b> on any student to upload their photograph (max 3 MB). Verify each name and percentage against the marksheet, then tick students, enter the exam year and publish.</p>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <label className="label">Exam year<input className="field" value={year} onChange={(e) => setYear(e.target.value)} /></label>
            <label className="flex max-w-xs gap-2 text-sm"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />Parents of the selected students have consented</label>
            <button className="btn-green" disabled={!picked.length} onClick={() => run(() => api('/admin/results-bulk', 'POST', { action: 'publish', ids: picked, year, consent }))}>Publish {picked.length || ''}</button>
            <button className="btn-line" disabled={!picked.length} onClick={() => run(() => api('/admin/results-bulk', 'POST', { action: 'unpublish', ids: picked }))}>Unpublish</button>
            <button className="link text-sm" onClick={() => setPicked(picked.length === q.data?.length ? [] : q.data?.map((r) => r._id) ?? [])}>Select all / none</button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="mb-3 font-semibold text-burgundy">{error}</p>}
      <Status {...q}>
        <ul className="card divide-y divide-line overflow-hidden">
          {q.data?.map((r) => {
            const img = r.photo?.url || r.image?.url;
            const state = isResults || type === 'testimonials' ? (r.published ? 'Published' : 'Draft') : r.visible ? 'Visible' : 'Hidden';
            return (
              <li key={r._id} className="flex flex-wrap items-center gap-3 border-b border-line p-3">
                {isResults && <input type="checkbox" aria-label={`Select ${r.name}`} checked={picked.includes(r._id)} onChange={(e) => setPicked(e.target.checked ? [...picked, r._id] : picked.filter((x) => x !== r._id))} />}
                {img ? (
                  <img src={img} alt="" loading="lazy" className="h-14 w-12 rounded object-cover object-top" />
                ) : (isResults || type === 'faculty' || type === 'gallery') ? (
                  <button
                    type="button"
                    onClick={() => setEditing(r)}
                    title="Upload photo"
                    aria-label={`Upload photo for ${r.name || r.title || r.description}`}
                    className="flex h-14 w-12 shrink-0 items-center justify-center rounded border border-dashed border-[#bdb8a9] bg-soft text-ink/50 transition-colors hover:border-forest hover:text-forest"
                  >
                    <ImagePlus size={18} aria-hidden />
                  </button>
                ) : null}
                <div className="min-w-32 grow"><b>{r.name || r.title || r.description}</b><p className="text-sm text-ink/60">{isResults ? `Class ${r.standard} · ${r.percentage}% · ${r.year || 'year not set'}` : r.qualification || r.category || r.summary || r.review?.slice(0, 80)}</p></div>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${state === 'Published' || state === 'Visible' ? 'border-forest/30 bg-forest/10 text-forest' : 'border-line bg-soft text-ink/70'}`}>{state}</span>
                <button className="link" onClick={() => setEditing(r)}>Edit</button>
                <button className="font-bold text-burgundy" onClick={() => confirm('Delete this permanently?') && run(() => api(`/admin/${type}/${r._id}`, 'DELETE'))}>Delete</button>
              </li>
            );
          })}
          {q.data?.length === 0 && <li className="p-5">Nothing here yet.</li>}
        </ul>
      </Status>
      {editing !== undefined && <Editor type={type} record={editing} done={(saved) => { setEditing(undefined); if (saved) q.reload(); }} />}
    </>
  );
}
