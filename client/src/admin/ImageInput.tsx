import { useState } from 'react';
import { api, type Img } from '../lib';

export default function ImageInput({ label, value, onChange }: { label: string; value: Img; onChange: (v: Img) => void }) {
  const [state, setState] = useState('');
  async function pick(file?: File) {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) return setState('Image must be under 8 MB.');
    setState('Uploading…');
    const form = new FormData();
    form.append('image', file);
    try { onChange(await api<Img>('/admin/upload', 'POST', form)); setState(''); }
    catch (e) { setState((e as Error).message); }
  }
  return (
    <div>
      <span className="label">{label}</span>
      {value?.url && <img src={value.url} alt="Current" className="mt-2 max-h-36 border border-line" />}
      <input aria-label={label} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="mt-2 block w-full text-sm" onChange={(e) => pick(e.target.files?.[0])} />
      {value?.url && <button type="button" className="link mt-1 text-sm" onClick={() => onChange({ url: '', publicId: '' })}>Remove image</button>}
      {state && <p role="status" className="text-sm font-semibold text-burgundy">{state}</p>}
    </div>
  );
}
