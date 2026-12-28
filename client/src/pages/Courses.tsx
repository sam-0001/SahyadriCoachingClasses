import { ArrowRight, BookOpen } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { PageHead, Status } from '../components/ui';
import { useApi, useTitle, type Course } from '../lib';
import NotFound from './NotFound';

export const PROGRAMMES = [
  { key: 'foundation', name: 'Foundation Programme', range: '5–7', classes: 'Classes 5th to 7th', text: 'Clear basics in language, numbers and science, and good study habits from the start.' },
  { key: 'excellence', name: 'Academic Excellence Programme', range: '8–9', classes: 'Classes 8th to 9th', text: 'Deeper concepts, disciplined practice and preparation for the board year ahead.' },
  { key: 'ssc', name: 'SSC Board Preparation', range: '10', classes: 'Class 10th', text: 'Complete coverage, revision and examination practice for the SSC board.' },
] as const;

export default function Courses() {
  useTitle('Courses for Classes 5th to 10th');
  const q = useApi<Course[]>('/courses');
  const { hash } = useLocation();
  useEffect(() => {
    if (q.data && hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [q.data, hash]);
  return (
    <>
      <PageHead eyebrow="Courses" title="Programmes for Classes 5th to 10th">
        Each stage of school needs a different kind of support. Choose your child’s class to see subjects and details.
      </PageHead>
      <div className="wrap pb-20">
        <Status {...q}>
          {PROGRAMMES.map((p) => (
            <section key={p.key} id={p.key} className="grid scroll-mt-24 gap-8 border-b border-line py-12 last:border-b-0 md:grid-cols-[1fr_1.6fr]">
              <div>
                <span className="inline-block rounded-full bg-forest/10 px-3 py-1 text-xs font-bold text-forest">{p.classes}</span>
                <h2 className="mt-3 text-2xl font-extrabold">{p.name}</h2>
                <p className="mt-3 leading-relaxed text-ink/75">{p.text}</p>
              </div>
              <ul className="grid gap-3">
                {q.data?.filter((c) => c.programme === p.key).map((c) => (
                  <li key={c._id}>
                    <Link to={`/courses/${c.slug}`} className="card-interactive group flex items-center gap-4 p-5">
                      <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-deep text-lg font-extrabold text-white">
                        {c.standard}
                      </span>
                      <div className="min-w-0 grow">
                        <h3 className="text-lg font-bold text-deep">{c.title}</h3>
                        <p className="mt-0.5 text-sm text-ink/80">{c.summary}</p>
                        <p className="mt-1.5 text-xs font-semibold text-forest">{c.subjects.join(' · ')}</p>
                      </div>
                      <ArrowRight className="shrink-0 text-forest transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </Status>
      </div>
    </>
  );
}

export function CourseDetail() {
  const { slug } = useParams();
  const q = useApi<Course[]>('/courses');
  const c = q.data?.find((x) => x.slug === slug);
  useTitle(c?.title ?? 'Course');
  if (!q.data) return <div className="wrap py-20"><Status {...q}>{null}</Status></div>;
  if (!c) return <NotFound />;
  const program = PROGRAMMES.find((p) => p.key === c.programme)!;
  const facts = [
    ['Medium', c.mediums.join(', ')],
    ['Fees', c.fees],
    ['Batch timings', c.batchTimings],
    ['Duration', c.duration],
  ];
  return (
    <>
      <PageHead eyebrow={program.name} title={c.title}>{c.summary}</PageHead>
      <div className="wrap section grid gap-12 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <h2 className="text-2xl font-extrabold">About this class</h2>
          <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-ink/85">{c.description}</p>
          <h2 className="mt-12 text-2xl font-extrabold">Subjects covered</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3">
            {c.subjects.map((s) => (
              <li key={s} className="card flex items-center gap-3 p-4 font-bold text-deep">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-forest/10 text-forest">
                  <BookOpen size={17} aria-hidden />
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
          <nav aria-label="Other classes" className="mt-12">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-ink/60">Explore other classes</p>
            <div className="flex flex-wrap gap-2">
              {q.data.map((o) => (
                <Link
                  key={o._id}
                  to={`/courses/${o.slug}`}
                  aria-current={o._id === c._id ? 'page' : undefined}
                  className="inline-flex min-h-11 items-center rounded-md border border-line bg-white px-4 py-2 text-sm font-bold text-deep transition-colors hover:border-forest aria-[current=page]:border-forest aria-[current=page]:bg-forest aria-[current=page]:text-white"
                >
                  {o.title}
                </Link>
              ))}
            </div>
          </nav>
        </div>
        <aside className="card h-fit border-t-4 border-t-forest p-6 lg:sticky lg:top-28">
          <h2 className="text-lg font-extrabold text-deep">Course overview</h2>
          <dl className="mt-3">
            {facts.map(([k, v]) => (
              <div key={k} className="border-b border-line/80 py-3 last:border-b-0">
                <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/55">{k}</dt>
                <dd className="mt-0.5 whitespace-pre-line font-bold text-deep">{v || 'Please contact us'}</dd>
              </div>
            ))}
          </dl>
          <Link to={`/book-demo?standard=${c.standard}`} className="btn-primary mt-6 w-full">Book a Free Demo Class</Link>
          <Link to="/contact" className="btn-line mt-3 w-full">Ask a question</Link>
        </aside>
      </div>
    </>
  );
}
