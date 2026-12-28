import { Award, ChevronLeft, ChevronRight, ImageIcon, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FacultyCard, PageHead, ResultCard, Status, useSettings } from '../components/ui';
import { useApi, useTitle, type Faculty, type Photo, type Result } from '../lib';

const chip =
  'inline-flex min-h-11 items-center rounded-md border border-line bg-white px-4 py-2 text-sm font-bold text-deep transition-colors hover:border-forest aria-pressed:border-forest aria-pressed:bg-forest aria-pressed:text-white';

export function Results() {
  useTitle('Results & Achievements');
  const q = useApi<Result[]>('/results');
  const [year, setYear] = useState('');
  const years = [...new Set(q.data?.map((r) => r.year))].filter(Boolean);
  const shown = q.data?.filter((r) => !year || r.year === year) ?? [];
  return (
    <>
      <PageHead eyebrow="Results & Achievements" title="Every Achievement Tells a Story.">
        Results shown here are entered and verified by the institute with parental consent.
      </PageHead>
      <div className="wrap section">
        <Status {...q}>
          {years.length > 1 && (
            <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter by year">
              {['', ...years].map((y) => (
                <button key={y} type="button" className={chip} aria-pressed={year === y} onClick={() => setYear(y)}>
                  {y || 'All years'}
                </button>
              ))}
            </div>
          )}
          {shown.length ? (
            <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
              {shown.map((r) => <ResultCard key={r._id} r={r} />)}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#c9c3b3] bg-white px-6 py-16 text-center">
              <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-burgundy/10 text-burgundy">
                <Award size={24} aria-hidden />
              </span>
              <h2 className="mt-4 text-xl font-bold text-deep">Verified results will be published here soon.</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink/75">
                All student records are double-checked against marksheets and published only after parental consent.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link className="btn-primary" to="/book-demo">Book a Free Demo Class</Link>
                <Link className="btn-line" to="/contact">Ask us about results</Link>
              </div>
            </div>
          )}
        </Status>
      </div>
    </>
  );
}

export function FacultyPage() {
  useTitle('Our Faculty');
  const q = useApi<Faculty[]>('/faculty');
  return (
    <>
      <PageHead eyebrow="Our Faculty" title="Learn From Dedicated Educators.">
        The teachers who take classes at Sahyadri, with their qualifications.
      </PageHead>
      <div className="wrap section">
        <Status {...q}>
          <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
            {q.data?.map((f) => <FacultyCard key={f._id} f={f} />)}
          </div>
          {q.data?.length === 0 && <p>Faculty profiles will appear here soon.</p>}
        </Status>
        <div className="card mt-14 flex flex-col items-start justify-between gap-4 border-l-4 border-l-forest p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-xl font-bold text-deep">Meet our teachers in person.</h2>
            <p className="mt-1 text-sm text-ink/75">Attend a demo class to experience our teaching style and ask questions directly.</p>
          </div>
          <Link className="btn-primary shrink-0" to="/book-demo">Book a Free Demo Class</Link>
        </div>
      </div>
    </>
  );
}

export function useLightbox() {
  const [index, setIndex] = useState<number | null>(null);
  return { index, open: setIndex };
}

export function Lightbox({ photos, index, open }: { photos: Photo[]; index: number | null; open: (i: number | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (index !== null && !ref.current?.open) ref.current?.showModal();
    if (index === null) ref.current?.close();
  }, [index]);
  const p = index === null ? null : photos[index];
  const step = (d: number) => index !== null && open((index + d + photos.length) % photos.length);
  const btn = 'flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-white/35 bg-white/10 text-white transition-colors hover:bg-white/20';
  return (
    <dialog
      ref={ref}
      onClose={() => open(null)}
      aria-label="Photograph viewer"
      className="surface-dark m-auto w-full max-w-5xl bg-transparent p-3 backdrop:bg-black/90"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
    >
      {p && index !== null && (
        <figure>
          <div className="flex items-center justify-between text-white">
            <span className="text-sm font-semibold text-white/80">{index + 1} / {photos.length}</span>
            <button type="button" className={btn} onClick={() => open(null)} aria-label="Close"><X aria-hidden /></button>
          </div>
          <img src={p.image.url} alt={p.description} className="mx-auto my-4 max-h-[70vh] w-auto rounded-md shadow-2xl" />
          <figcaption className="flex items-center gap-3 text-white">
            <button type="button" className={btn} onClick={() => step(-1)} aria-label="Previous"><ChevronLeft aria-hidden /></button>
            <span className="grow text-center text-sm sm:text-base">{p.description}</span>
            <button type="button" className={btn} onClick={() => step(1)} aria-label="Next"><ChevronRight aria-hidden /></button>
          </figcaption>
        </figure>
      )}
    </dialog>
  );
}

export function Gallery() {
  useTitle('Gallery');
  const s = useSettings();
  const q = useApi<Photo[]>('/gallery');
  const [cat, setCat] = useState('');
  const box = useLightbox();
  const shown = q.data?.filter((p) => !cat || p.category === cat) ?? [];
  return (
    <>
      <PageHead eyebrow="Gallery" title="Inside the institute">
        Classrooms, teaching, celebrations and student achievements.
      </PageHead>
      <div className="wrap section">
        <Status {...q}>
          <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {['', ...s.galleryCategories].map((c) => (
              <button key={c} type="button" className={chip} aria-pressed={cat === c} onClick={() => setCat(c)}>
                {c || 'All'}
              </button>
            ))}
          </div>
          {shown.length ? (
            <div className="columns-2 gap-3.5 md:columns-3">
              {shown.map((p, i) => (
                <button
                  key={p._id}
                  type="button"
                  onClick={() => box.open(i)}
                  className="group mb-3.5 block w-full break-inside-avoid overflow-hidden rounded-md border border-line bg-white"
                >
                  <img
                    src={p.image.url}
                    alt={p.description}
                    loading="lazy"
                    className="w-full transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#c9c3b3] bg-white px-6 py-16 text-center">
              <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-forest/10 text-forest">
                <ImageIcon size={24} aria-hidden />
              </span>
              <p className="mt-4 font-bold text-deep">Photographs{cat && ` of ${cat.toLowerCase()}`} will be added soon.</p>
              <Link className="link mt-3" to="/contact">Visit us to see the classrooms</Link>
            </div>
          )}
          <Lightbox photos={shown} {...box} />
        </Status>
      </div>
    </>
  );
}
