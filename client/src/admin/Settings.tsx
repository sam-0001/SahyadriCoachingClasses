import { useState, type FormEvent } from 'react';
import { useSettings } from '../components/ui';
import { api, ApiError, type Settings } from '../lib';
import ImageInput from './ImageInput';

const FIELDS: [keyof Settings, string, ('area' | 'list')?][] = [
  ['instituteName', 'Institute name'], ['phones', 'Contact numbers (comma separated)', 'list'], ['whatsapp', 'WhatsApp number'], ['email', 'Email'],
  ['address', 'Address (English)', 'area'], ['addressMr', 'Address (Marathi)', 'area'], ['mapQuery', 'Google Maps location (place name, address or latitude,longitude)'], ['hours', 'Business hours', 'area'],
  ['facebook', 'Facebook link'], ['instagram', 'Instagram link'], ['youtube', 'YouTube link'],
  ['heroTitle', 'Homepage heading', 'area'], ['heroText', 'Homepage supporting text', 'area'], ['introText', 'Introduction', 'area'], ['galleryCategories', 'Gallery categories (comma separated)', 'list'],
];

export default function SettingsPage({ reloadSite }: { reloadSite: () => void }) {
  const current = useSettings();
  const [v, setV] = useState<any>(() => ({ ...current, phones: current.phones.join(', '), galleryCategories: current.galleryCategories.join(', ') }));
  const [msg, setMsg] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: string, x: string) => { setV((o: any) => ({ ...o, [k]: x })); setMsg(''); };
  async function save(e: FormEvent) {
    e.preventDefault(); setErrors({});
    const split = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);
    try { await api('/admin/settings', 'PUT', { ...v, phones: split(v.phones), galleryCategories: split(v.galleryCategories) }); setMsg('Saved.'); reloadSite(); }
    catch (x) { setMsg((x as Error).message); setErrors((x as ApiError).fields); }
  }
  return (
    <form onSubmit={save} noValidate className="grid max-w-2xl gap-4 bg-white p-6">
      <ImageInput label="Logo" value={{ url: v.logoUrl }} onChange={(i) => set('logoUrl', i.url || '/logo.webp')} />
      <ImageInput label="Homepage photograph (classroom or teaching)" value={{ url: v.heroImage }} onChange={(i) => set('heroImage', i.url)} />
      {FIELDS.map(([k, label, t]) => <label key={k} className="label">{label}{t === 'area' ? <textarea className="field" rows={3} value={v[k]} onChange={(e) => set(k, e.target.value)} /> : <input className="field" value={v[k]} onChange={(e) => set(k, e.target.value)} />}{errors[k] && <span className="block text-burgundy">{errors[k]}</span>}</label>)}
      <p role="status" className="font-bold">{msg}</p>
      <button className="btn-green">Save settings</button>
    </form>
  );
}
