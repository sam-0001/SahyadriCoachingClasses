import { AlertCircle, Loader2, Trash2, Upload } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { api, type Img } from '../lib';

const MAX_BYTES = 3 * 1024 * 1024;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

async function prepareForUpload(file: File): Promise<File> {
  // Keep original small files untouched; downscale larger photos (still <= 3 MB) so they upload fast on mobile & serverless.
  if (file.size <= 350 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const max = 1000;
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bmp.width * scale));
    canvas.height = Math.max(1, Math.round(bmp.height * scale));
    canvas.getContext('2d')?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/webp', 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' });
  } catch {
    return file;
  }
}

export default function ImageInput({ label, value, onChange }: { label: string; value: Img; onChange: (v: Img) => void }) {
  const inputId = useId();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function pick(file?: File) {
    if (ref.current) ref.current.value = '';
    if (!file) return;
    setError('');
    if (!ACCEPTED.includes(file.type)) {
      return setError('Please upload a JPG, PNG, WebP or AVIF image.');
    }
    if (file.size > MAX_BYTES) {
      return setError(`Image must be 3 MB or smaller (selected file is ${(file.size / (1024 * 1024)).toFixed(1)} MB).`);
    }
    setBusy(true);
    try {
      const ready = await prepareForUpload(file);
      const form = new FormData();
      form.append('image', ready);
      onChange(await api<Img>('/admin/upload', 'POST', form));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <label htmlFor={inputId} className="label">{label}</label>
      <div className="mt-2 flex flex-col gap-3 rounded-md border border-dashed border-[#bdb8a9] bg-ivory/60 p-3.5 sm:flex-row sm:items-center">
        {value?.url ? (
          <img
            src={value.url}
            alt="Current preview"
            className="h-24 w-20 shrink-0 rounded-md border border-line bg-white object-cover object-top"
          />
        ) : (
          <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-md border border-line bg-white text-ink/40">
            <Upload size={22} aria-hidden />
          </div>
        )}
        <div className="min-w-0 grow">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={inputId}
              className={`btn-line !min-h-10 !px-4 !py-2 !text-xs cursor-pointer ${busy ? 'pointer-events-none opacity-60' : ''}`}
            >
              {busy ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Upload size={14} aria-hidden />}
              {busy ? 'Uploading…' : value?.url ? 'Change photo' : 'Upload photo'}
            </label>
            {value?.url && (
              <button
                type="button"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-md px-3 py-2 text-xs font-bold text-burgundy hover:bg-burgundy/10"
                onClick={() => onChange({ url: '', publicId: '' })}
              >
                <Trash2 size={14} aria-hidden />
                Remove
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-ink/60">JPG, PNG, WebP or AVIF · Max 3 MB</p>
        </div>
        <input
          ref={ref}
          id={inputId}
          aria-label={label}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="sr-only"
          disabled={busy}
          onChange={(e) => pick(e.target.files?.[0])}
        />
      </div>
      {error && (
        <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-burgundy">
          <AlertCircle size={14} className="shrink-0" aria-hidden />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
