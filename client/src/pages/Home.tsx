import { ArrowRight, BookOpen, ClipboardCheck, LineChart, PencilLine, UserRound, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ContactDetails, MapFrame } from '../components/Contact';
import { FacultyCard, ResultCard, useSettings } from '../components/ui';
import { useApi, useTitle, type Faculty, type Photo, type Result, type Testimonial } from '../lib';
import { Lightbox, useLightbox } from './Showcase';
import { PROGRAMMES } from './Courses';

const WHY = [
  [Users, 'Experienced Faculty', 'Teachers with postgraduate and teaching qualifications guide each class.'],
  [UserRound, 'Personal Attention', 'Teachers notice where a student is stuck and help at that point.'],
  [BookOpen, 'Concept-Based Learning', 'Ideas are explained before they are memorised.'],
  [ClipboardCheck, 'Regular Assessments', 'Frequent tests show what has been learnt and what needs work.'],
  [PencilLine, 'Exam Preparation', 'Practice in writing complete, well-presented answers on time.'],
  [LineChart, 'Progress Monitoring', 'Performance is followed over the year, not only before exams.'],
] as const;
const STAGES = [
  ['Understand', 'Concepts explained clearly, with examples.'], ['Practise', 'Guided exercises, then independent work.'],
  ['Evaluate', 'Tests that show strengths and gaps.'], ['Improve', 'Mistakes reviewed and doubts cleared.'], ['Achieve', 'Confidence carried into examinations.'],
];

export default function Home() {
  useTitle('Coaching Classes in Jamner for 5th to 10th');
  const s = useSettings();
  const results = useApi<Result[]>('/results').data;
  const faculty = useApi<Faculty[]>('/faculty').data;
  const gallery = useApi<Photo[]>('/gallery').data?.slice(0, 5) ?? [];
  const reviews = useApi<Testimonial[]>('/testimonials').data?.slice(0, 3) ?? [];
  const box = useLightbox();

  return (
    <>
      <section className="border-b border-line">
        <div className="wrap grid gap-10 py-10 md:py-16 lg:grid-cols-[1.1fr_1fr] lg:items-stretch">
          <div className="reveal self-center">
            <p className="eyebrow">Sahyadri Coaching Classes | Jamner</p>
            <h1 className="mt-5 whitespace-pre-line text-[2.35rem] font-extrabold leading-[1.08] sm:text-5xl lg:text-[3.4rem]">{s.heroTitle}</h1>
            <p className="mt-6 max-w-xl text-lg text-ink/80">{s.heroText}</p>
            <p className="mt-6 border-l-4 border-burgundy pl-4 font-bold text-deep">Classes 5th to 10th<br />Marathi & Semi-English Medium</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link className="btn-primary" to="/book-demo">Book a Free Demo Class</Link>
              <Link className="btn-line" to="/courses">Explore Our Courses</Link>
            </div>
            <p lang="mr" className="mt-8 text-xl font-semibold text-navy">ज्ञानं परमं ध्येयम्</p>
          </div>
          {s.heroImage
            ? <img src={s.heroImage} alt="Learning at Sahyadri Coaching Classes, Jamner" fetchPriority="high" width={900} height={1000} className="reveal aspect-[4/5] h-full w-full object-cover sm:aspect-[4/3] lg:aspect-auto lg:min-h-[34rem]" />
            : (
              <div className="reveal flex flex-col justify-between gap-10 bg-deep p-8 text-white sm:p-12">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70">What we teach</p>
                <ul lang="mr" className="text-4xl font-bold sm:text-5xl">
                  {[['गणित', 'Mathematics'], ['विज्ञान', 'Science'], ['इंग्रजी', 'English'], ['मराठी', 'Marathi']].map(([mr, en]) => (
                    <li key={en} className="flex items-baseline justify-between gap-4 border-b border-white/20 py-4">{mr}<span lang="en" className="text-sm font-semibold text-white/70">{en}</span></li>
                  ))}
                </ul>
                <p lang="mr" className="text-white/80">५ वी ते १० वी · सेमी इंग्रजी | मराठी</p>
              </div>
            )}
        </div>
      </section>

      <section className="section bg-white">
        <div className="wrap grid gap-10 md:grid-cols-[1fr_1.3fr]">
          <div><p className="eyebrow">Our institute</p><h2 className="h2">Education That Builds Confidence.</h2></div>
          <div><p className="whitespace-pre-line text-lg">{s.introText}</p><Link className="btn-line mt-8" to="/about">About Us</Link></div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="eyebrow">Courses</p><h2 className="h2">Find the Right Learning Programme</h2>
          <div className="mt-10 grid border border-line lg:grid-cols-3">
            {PROGRAMMES.map((p) => {
              const dark = p.key === 'ssc';
              return (
                <article key={p.key} className={`flex flex-col border-line p-7 max-lg:border-b lg:border-r lg:last:border-r-0 ${dark ? 'bg-deep text-white' : 'bg-white'}`}>
                  <p className={`text-5xl font-extrabold ${dark ? 'text-white' : 'text-forest'}`}>{p.range}</p>
                  <h3 className={`mt-5 text-xl font-bold ${dark ? '!text-white' : ''}`}>{p.name}</h3>
                  <p className={`text-sm font-semibold ${dark ? 'text-white/70' : 'text-burgundy'}`}>{p.classes}</p>
                  <p className="mt-3 grow">{p.text}</p>
                  <p className={`mt-5 border-t pt-4 text-sm ${dark ? 'border-white/20' : 'border-line'}`}>Mathematics · Science · English · Marathi</p>
                  <Link to={`/courses#${p.key}`} className={`mt-5 inline-flex items-center gap-2 font-bold underline underline-offset-4 ${dark ? '' : 'text-forest'}`}>Learn More <ArrowRight size={16} aria-hidden /><span className="sr-only">about {p.name}</span></Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section bg-soft">
        <div className="wrap">
          <p className="eyebrow">Why Sahyadri?</p><h2 className="h2">A Better Approach to Learning.</h2>
          <ul className="mt-10 grid gap-x-12 md:grid-cols-2">
            {WHY.map(([Icon, title, text]) => (
              <li key={title} className="flex gap-5 border-t border-[#cfcabb] py-6"><Icon size={26} strokeWidth={1.6} className="shrink-0 text-forest" aria-hidden />
                <div><h3 className="text-lg font-bold">{title}</h3><p className="text-ink/75">{text}</p></div></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-white">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="eyebrow">Results & Achievements</p><h2 className="h2">Every Achievement Tells a Story.</h2></div>
            <Link className="btn-line" to="/results">View All Results</Link>
          </div>
          {results?.length
            ? <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">{results.slice(0, 8).map((r) => <ResultCard key={r._id} r={r} />)}</div>
            : results && <p className="mt-8 border-t border-line pt-6 text-ink/70">Verified results will be published here soon.</p>}
        </div>
      </section>

      {!!faculty?.length && (
        <section className="section">
          <div className="wrap">
            <p className="eyebrow">Faculty</p><h2 className="h2">Learn From Dedicated Educators.</h2>
            <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">{faculty.slice(0, 4).map((f) => <FacultyCard key={f._id} f={f} />)}</div>
            <Link to="/faculty" className="link mt-8">Meet our faculty <ArrowRight size={16} aria-hidden /></Link>
          </div>
        </section>
      )}

      <section className="section bg-deep text-white">
        <div className="wrap">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70">Teaching approach</p>
          <h2 className="h2 !text-white">How learning moves forward.</h2>
          <ol className="mt-12 grid md:grid-cols-5">
            {STAGES.map(([t, d], i) => (
              <li key={t} className="border-white/25 py-5 max-md:border-l max-md:pl-6 md:border-t md:pr-5">
                <span className="text-sm font-bold text-white/60">0{i + 1}</span><h3 className="mt-1 text-xl font-bold !text-white">{t}</h3><p className="mt-2 text-sm text-white/80">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="section bg-white">
          <div className="wrap">
            <h2 className="h2">What Parents and Students Say.</h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {reviews.map((t) => (
                <figure key={t._id} className="border-t-2 border-burgundy pt-5">
                  <blockquote className="text-lg">{t.review}</blockquote>
                  <figcaption className="mt-4 flex items-center gap-3 font-bold">{t.photo?.url && <img src={t.photo.url} alt="" loading="lazy" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />}
                    <span>{t.name}{t.standard && <span className="block text-sm font-normal">Class {t.standard}</span>}</span></figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="section">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4"><h2 className="h2">Life at Sahyadri</h2><Link className="btn-line" to="/gallery">View Gallery</Link></div>
            <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
              {gallery.map((p, i) => (
                <button key={p._id} onClick={() => box.open(i)} className={i === 0 ? 'col-span-2 row-span-2' : ''}>
                  <img src={p.image.url} alt={p.description} loading="lazy" width={600} height={450} className="aspect-[4/3] h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <Lightbox photos={gallery} {...box} />
          </div>
        </section>
      )}

      <section className="bg-burgundy py-16 text-white">
        <div className="wrap flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div><h2 className="text-3xl font-bold !text-white md:text-4xl">Experience the Sahyadri Way of Learning.</h2><p className="mt-3 text-lg text-white/90">Book a demo class and experience our teaching approach.</p></div>
          <Link to="/book-demo" className="btn shrink-0 border-white bg-white text-burgundy hover:bg-ivory">Book Your Free Demo Class</Link>
        </div>
      </section>

      <section className="section bg-white">
        <div className="wrap grid gap-10 lg:grid-cols-2">
          <div><p className="eyebrow">Visit us</p><h2 className="h2 mb-6">Find us in Jamner.</h2><ContactDetails /><Link className="btn-green mt-8" to="/contact">Send an Enquiry</Link></div>
          <MapFrame />
        </div>
      </section>
    </>
  );
}
