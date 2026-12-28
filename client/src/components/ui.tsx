import { createContext, useContext, type ReactNode } from 'react';
import type { Faculty, Result, Settings } from '../lib';

export const SettingsContext = createContext<Settings>(null!);
export const useSettings = () => useContext(SettingsContext);

export function Status({ data, error, reload, children }: { data: unknown; error: string; reload: () => void; children: ReactNode }) {
  if (error) return <div role="alert" className="border-l-4 border-burgundy bg-white p-5">{error} <button className="link ml-2" onClick={reload}>Try again</button></div>;
  if (!data) return <div role="status" className="min-h-40 animate-pulse bg-soft p-5 text-sm">Loading…</div>;
  return <>{children}</>;
}

export function PageHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <header className="border-b border-line">
      <div className="wrap grid gap-6 py-14 md:grid-cols-[1.2fr_1fr] md:items-end md:py-20">
        <div><p className="eyebrow">{eyebrow}</p><h1 className="mt-4 text-4xl font-extrabold leading-[1.08] md:text-6xl">{title}</h1></div>
        {children && <div className="text-lg text-ink/80">{children}</div>}
      </div>
    </header>
  );
}

export function Placeholder({ label, className = '' }: { label: string; className?: string }) {
  return <div className={`flex items-center justify-center bg-soft p-3 text-center text-xs text-ink/65 ${className}`}>{label}</div>;
}

export function ResultCard({ r }: { r: Result }) {
  return (
    <article className="border border-line bg-white">
      {r.photo?.url
        ? <img src={r.photo.url} alt={`${r.name}, Class ${r.standard}`} loading="lazy" width={300} height={375} className="aspect-[4/5] w-full object-cover object-top" />
        : <Placeholder label="Photograph not available" className="aspect-[4/5] w-full" />}
      <div className="border-t-2 border-burgundy p-3 sm:p-4">
        <p className="text-2xl font-extrabold text-deep">{r.percentage.toFixed(2)}%</p>
        <h3 lang="mr" className="font-bold">{r.name}</h3>
        <p className="text-sm text-ink/70">Class {r.standard}{r.year && ` · ${r.year}`}</p>
        {r.marks && <p className="mt-1 text-sm text-ink/70">{r.marks}</p>}
      </div>
    </article>
  );
}

export function FacultyCard({ f }: { f: Faculty }) {
  return (
    <article>
      {f.photo?.url
        ? <img src={f.photo.url} alt={f.name} loading="lazy" width={320} height={348} className="aspect-[11/12] w-full bg-soft object-cover object-top" />
        : <Placeholder label="Photograph to be added" className="aspect-[11/12] w-full" />}
      <div className="border-t-2 border-forest pt-3">
        <h3 lang="mr" className="text-base font-bold sm:text-lg">{f.name}</h3>
        {f.qualification && <p className="text-sm">{f.qualification}</p>}
        {f.specialization && <p className="text-sm font-semibold text-forest">{f.specialization}</p>}
        {f.experience && <p className="text-sm text-ink/70">Experience: {f.experience}</p>}
      </div>
    </article>
  );
}
