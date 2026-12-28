import { AlertCircle, Award, GraduationCap } from 'lucide-react';
import { createContext, useContext, type ReactNode } from 'react';
import type { Faculty, Result, Settings } from '../lib';

export const SettingsContext = createContext<Settings>(null!);
export const useSettings = () => useContext(SettingsContext);

export function Status({ data, error, reload, children }: { data: unknown; error: string; reload: () => void; children: ReactNode }) {
  if (error) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-3 rounded-md border border-burgundy/30 border-l-4 border-l-burgundy bg-white p-5 shadow-xs">
        <AlertCircle size={20} className="shrink-0 text-burgundy" aria-hidden />
        <span className="grow text-sm font-medium text-ink">{error}</span>
        <button type="button" className="link text-sm" onClick={reload}>Try again</button>
      </div>
    );
  }
  if (!data) {
    return (
      <div role="status" aria-label="Loading content" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="overflow-hidden rounded-md border border-line bg-white p-5">
            <div className="h-4 w-24 animate-pulse rounded bg-soft" />
            <div className="mt-3 h-6 w-3/4 animate-pulse rounded bg-soft" />
            <div className="mt-2 h-4 w-full animate-pulse rounded bg-soft" />
            <div className="mt-1.5 h-4 w-2/3 animate-pulse rounded bg-soft" />
          </div>
        ))}
      </div>
    );
  }
  return <>{children}</>;
}

export function PageHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <header className="border-b border-line bg-gradient-to-b from-white via-white to-ivory">
      <div className="wrap grid gap-6 py-12 md:grid-cols-[1.25fr_1fr] md:items-end md:py-16">
        <div className="reveal">
          <p className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-burgundy" aria-hidden />
            {eyebrow}
          </p>
          <h1 className="mt-3.5 text-3xl font-extrabold leading-[1.08] sm:text-4xl md:text-5xl">{title}</h1>
        </div>
        {children && <div className="reveal text-base leading-relaxed text-ink/80 md:text-lg">{children}</div>}
      </div>
    </header>
  );
}

export function Placeholder({ label, className = '' }: { label: string; className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 bg-soft p-4 text-center text-xs font-medium text-ink/65 ${className}`}>
      <GraduationCap size={24} className="text-forest/40" aria-hidden />
      <span>{label}</span>
    </div>
  );
}

export function ResultCard({ r }: { r: Result }) {
  return (
    <article className="card-interactive group overflow-hidden">
      {r.photo?.url
        ? (
          <div className="overflow-hidden bg-soft">
            <img
              src={r.photo.url}
              alt={`${r.name}, Class ${r.standard}`}
              loading="lazy"
              width={300}
              height={375}
              className="aspect-[4/5] w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
        )
        : <Placeholder label="Photograph not available" className="aspect-[4/5] w-full" />}
      <div className="border-t-2 border-burgundy p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-2xl font-extrabold tracking-tight text-deep">{r.percentage.toFixed(2)}%</p>
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-burgundy/10 text-burgundy">
            <Award size={15} aria-hidden />
          </span>
        </div>
        <h3 lang="mr" className="mt-1 font-bold text-deep">{r.name}</h3>
        <p className="text-sm text-ink/70">Class {r.standard}{r.year && ` · ${r.year}`}</p>
        {r.marks && <p className="mt-1 text-xs text-ink/65">{r.marks}</p>}
      </div>
    </article>
  );
}

export function FacultyCard({ f }: { f: Faculty }) {
  return (
    <article className="card-interactive group overflow-hidden">
      {f.photo?.url
        ? (
          <div className="overflow-hidden bg-soft">
            <img
              src={f.photo.url}
              alt={f.name}
              loading="lazy"
              width={320}
              height={348}
              className="aspect-[11/12] w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
        )
        : <Placeholder label="Photograph to be added" className="aspect-[11/12] w-full" />}
      <div className="border-t-2 border-forest p-4">
        <h3 lang="mr" className="text-base font-bold text-deep sm:text-lg">{f.name}</h3>
        {f.qualification && <p className="mt-1 text-sm font-medium text-ink/80">{f.qualification}</p>}
        {f.specialization && (
          <p className="mt-2 inline-block rounded bg-forest/10 px-2.5 py-0.5 text-xs font-bold text-forest">
            {f.specialization}
          </p>
        )}
        {f.experience && <p className="mt-2 text-xs font-medium text-ink/65">Experience: {f.experience}</p>}
      </div>
    </article>
  );
}
