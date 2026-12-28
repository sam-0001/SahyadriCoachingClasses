import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FacultyCard, PageHead, ResultCard, Status, useSettings } from '../components/ui';
import { useApi, useTitle, type Faculty, type Photo, type Result } from '../lib';

const chip = 'border border-line bg-white px-4 py-2.5 text-sm font-semibold aria-pressed:border-forest aria-pressed:bg-forest aria-pressed:text-white';

export function Results() {
  useTitle('Results & Achievements');
  const q = useApi<Result[]>('/results');
  const [year, setYear] = useState('');
  const years = [...new Set(q.data?.map((r) => r.year))].filter(Boolean);
  const shown = q.data?.filter((r) => !year || r.year === year) ?? [];
  return (
    <>
      <PageHead eyebrow="Results & Achievements" title="Every Achievement Tells a Story.">Results shown here are entered and verified by the institute.</PageHead>
      <div className="wrap section">
        <Status {...q}>
          {years.length > 1 && <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter by year">{['', ...years].map((y) => <button key={y} className={chip} aria-pressed={year === y} onClick={() => setYear(y)}>{y || 'All years'}</button>)}</div>}
          {shown.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">{shown.map((r) => <ResultCard key={r._id} r={r} />)}</div>
            : <p className="text-lg">Verified results will be published here soon. <Link className="link" to="/contact">Ask us about results</Link></p>}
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
      <PageHead eyebrow="Our Faculty" title="Learn From Dedicated Educators.">The teachers who take classes at Sahyadri, with their qualifications.</PageHead>
      <div className="wrap section">
        <Status {...q}>
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">{q.data?.map((f) => <FacultyCard key={f._id} f={f} />)}</div>
          {q.data?.length === 0 && <p>Faculty profiles will appear here soon.</p>}
        </Status>
        <div className="mt-16 border-t border-line pt-8"><p className="text-lg">Meet our teachers in a demo class.</p><Link className="btn-primary mt-4" to="/book-demo">Book a Free Demo Class</Link></div>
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
  const btn = 'flex h-12 w-12 items-center justify-center border border-white/40 text-white hover:bg-white/10';
  return (
    <dialog ref={ref} onClose={() => open(null)} aria-label="Photograph viewer" className="m-auto w-full max-w-5xl bg-transparent p-3 backdrop:bg-black/90"
      onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}>
      {p && <figure>
        <div className="flex justify-end"><button className={btn} onClick={() => open(null)} aria-label="Close"><X /></button></div>
        <img src={p.image.url} alt={p.description} className="mx-auto my-3 max-h-[70vh] w-auto" />
        <figcaption className="flex items-center gap-3 text-white"><button className={btn} onClick={() => step(-1)} aria-label="Previous"><ChevronLeft /></button><span className="grow text-center">{p.description}</span><button className={btn} onClick={() => step(1)} aria-label="Next"><ChevronRight /></button></figcaption>
      </figure>}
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
      <PageHead eyebrow="Gallery" title="Inside the institute">Classrooms, teaching, celebrations and student achievements.</PageHead>
      <div className="wrap section">
        <Status {...q}>
          <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter by category">{['', ...s.galleryCategories].map((c) => <button key={c} className={chip} aria-pressed={cat === c} onClick={() => setCat(c)}>{c || 'All'}</button>)}</div>
          {shown.length ? (
            <div className="columns-2 gap-3 md:columns-3">
              {shown.map((p, i) => <button key={p._id} onClick={() => box.open(i)} className="mb-3 block w-full break-inside-avoid"><img src={p.image.url} alt={p.description} loading="lazy" className="w-full" /></button>)}
            </div>
          ) : <div className="border border-dashed border-[#bdb8a9] bg-white px-6 py-16 text-center"><p className="font-bold">Photographs{cat && ` of ${cat.toLowerCase()}`} will be added soon.</p><Link className="link mt-3" to="/contact">Visit us to see the classrooms</Link></div>}
          <Lightbox photos={shown} {...box} />
        </Status>
      </div>
    </>
  );
}
