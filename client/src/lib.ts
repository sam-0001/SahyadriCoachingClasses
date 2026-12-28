import { useCallback, useEffect, useState } from 'react';

export type Img = { url: string; publicId?: string };
export type Course = { _id: string; title: string; slug: string; standard: number; programme: 'foundation' | 'excellence' | 'ssc'; summary: string; description: string; subjects: string[]; mediums: string[]; fees: string; batchTimings: string; duration: string; visible: boolean; order: number };
export type Result = { _id: string; name: string; standard: number; year: string; marks: string; percentage: number; photo?: Img };
export type Faculty = { _id: string; name: string; qualification: string; specialization: string; experience: string; photo?: Img };
export type Photo = { _id: string; description: string; category: string; image: Img };
export type Testimonial = { _id: string; name: string; review: string; standard?: number; photo?: Img };
export type Settings = { instituteName: string; logoUrl: string; phones: string[]; whatsapp: string; email: string; address: string; addressMr: string; mapQuery: string; hours: string; facebook: string; instagram: string; youtube: string; heroImage: string; heroTitle: string; heroText: string; introText: string; galleryCategories: string[] };

export class ApiError extends Error {
  constructor(message: string, public status: number, public fields: Record<string, string> = {}) { super(message); }
}

export async function api<T = any>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const form = body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: { 'X-Requested-With': 'scc', ...(body && !form ? { 'Content-Type': 'application/json' } : {}) },
      body: form ? body : body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || 'Something went wrong. Please try again.', res.status, data.fields);
  return data as T;
}

export function useApi<T>(path: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    setError('');
    api<T>(path).then((d) => live && setData(d), (e) => live && setError(e.message));
    return () => { live = false; };
  }, [path, tick]);
  return { data, error, reload: useCallback(() => setTick((t) => t + 1), []) };
}

export function useTitle(title: string) {
  useEffect(() => { document.title = `${title} | Sahyadri Coaching Classes, Jamner`; }, [title]);
}

export const tel = (p: string) => `tel:+91${p}`;
export const wa = (p: string, text = 'Hello Sahyadri Coaching Classes, I would like to know about admissions.') => `https://wa.me/91${p}?text=${encodeURIComponent(text)}`;
export const prettyPhone = (p: string) => `${p.slice(0, 5)} ${p.slice(5)}`;
