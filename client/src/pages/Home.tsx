import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  Lightbulb,
  LineChart,
  PencilLine,
  Phone,
  TrendingUp,
  UserRound,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ContactDetails, MapFrame } from '../components/Contact';
import { HeroItem, HeroStage, Reveal, StaggerGroup, StaggerItem, StaggerLi, StaggerList } from '../components/Motion';
import { FacultyCard, ResultCard, useSettings } from '../components/ui';
import { tel, useApi, useTitle, type Faculty, type Photo, type Result, type Testimonial } from '../lib';
import { PROGRAMMES } from './Courses';
import { Lightbox, useLightbox } from './Showcase';

const WHY = [
  [Users, 'Experienced Faculty', 'Teachers with postgraduate and teaching qualifications guide each class.'],
  [UserRound, 'Personal Attention', 'Teachers notice where a student is stuck and help at that point.'],
  [BookOpen, 'Concept-Based Learning', 'Ideas are explained before they are memorised.'],
  [ClipboardCheck, 'Regular Assessments', 'Frequent tests show what has been learnt and what needs work.'],
  [PencilLine, 'Exam Preparation', 'Practice in writing complete, well-presented answers on time.'],
  [LineChart, 'Progress Monitoring', 'Performance is followed over the year, not only before exams.'],
] as const;

const STAGES = [
  [Lightbulb, 'Understand', 'Concepts explained clearly, with examples.'],
  [PencilLine, 'Practise', 'Guided exercises, then independent work.'],
  [ClipboardCheck, 'Evaluate', 'Tests that show strengths and gaps.'],
  [TrendingUp, 'Improve', 'Mistakes reviewed and doubts cleared.'],
  [Award, 'Achieve', 'Confidence carried into examinations.'],
] as const;

export default function Home() {
  useTitle('Coaching Classes in Jamner for 5th to 10th');
  const s = useSettings();
  const results = useApi<Result[]>('/results').data;
  const faculty = useApi<Faculty[]>('/faculty').data;
  const gallery = useApi<Photo[]>('/gallery').data?.slice(0, 5) ?? [];
  const reviews = useApi<Testimonial[]>('/testimonials').data?.slice(0, 3) ?? [];
  const box = useLightbox();

  const facts = [
    ['Classes', '5th to 10th'],
    ['Mediums', 'Marathi & Semi-English'],
    ['Core Subjects', '4 Subjects'],
    ['Educators', faculty?.length ? `${faculty.length} Faculty Members` : 'Qualified Faculty'],
  ];

  return (
    <>
      <section className="border-b border-line bg-gradient-to-b from-white via-ivory to-ivory">
        <div className="wrap grid gap-10 py-10 md:py-16 lg:grid-cols-[1.15fr_1fr] lg:items-stretch">
          <HeroStage className="self-center">
            <HeroItem>
              <span className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-forest/[0.06] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-forest">
                <span className="h-1.5 w-1.5 rounded-full bg-forest" aria-hidden />
                Admissions Open · Jamner
              </span>
            </HeroItem>
            <HeroItem>
              <h1 className="mt-5 whitespace-pre-line text-[2.25rem] font-extrabold leading-[1.08] sm:text-5xl lg:text-[3.35rem]">
                {s.heroTitle}
              </h1>
            </HeroItem>
            <HeroItem>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/80 sm:text-lg">{s.heroText}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-l-4 border-burgundy pl-4 font-bold text-deep">
                <span>Classes 5th to 10th</span>
                <span className="hidden h-4 w-px bg-line sm:inline-block" aria-hidden />
                <span>Marathi &amp; Semi-English Medium</span>
              </div>
            </HeroItem>
            <HeroItem>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link className="btn-primary" to="/book-demo">
                  Book a Free Demo Class
                  <ArrowRight size={16} aria-hidden />
                </Link>
                <Link className="btn-line" to="/courses">Explore Our Courses</Link>
              </div>
              <p lang="mr" className="mt-8 flex items-center gap-3 text-lg font-bold text-navy">
                <span className="h-0.5 w-6 bg-gold" aria-hidden />
                ज्ञानं परमं ध्येयम्
              </p>
            </HeroItem>
          </HeroStage>

          <HeroStage delay={0.18} className="flex">
            <HeroItem className="flex w-full">
              {s.heroImage ? (
                <div className="w-full overflow-hidden rounded-lg border border-line bg-white shadow-[0_18px_40px_-24px_rgba(23,61,41,0.35)]">
                  <img
                    src={s.heroImage}
                    alt="Learning at Sahyadri Coaching Classes, Jamner"
                    fetchPriority="high"
                    width={900}
                    height={1000}
                    className="aspect-[4/5] h-full w-full object-cover sm:aspect-[4/3] lg:aspect-auto lg:min-h-[34rem]"
                  />
                </div>
              ) : (
                <div className="surface-dark hero-grid-bg relative flex w-full flex-col justify-between gap-8 overflow-hidden rounded-lg bg-deep p-7 text-white shadow-[0_20px_48px_-24px_rgba(23,61,41,0.55)] sm:p-10">
                  <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-forest/45 blur-3xl" aria-hidden />
                  <div className="relative flex items-center justify-between gap-3">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">What we teach</p>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white">
                      <GraduationCap size={18} aria-hidden />
                    </span>
                  </div>
                  <ul lang="mr" className="relative">
                    {[
                      ['गणित', 'Mathematics'],
                      ['विज्ञान', 'Science'],
                      ['इंग्रजी', 'English'],
                      ['मराठी', 'Marathi'],
                    ].map(([mr, en]) => (
                      <li key={en} className="border-b border-white/15 last:border-b-0">
                        <Link
                          to="/courses"
                          className="group flex items-baseline justify-between gap-4 py-4 transition-colors duration-150 hover:text-gold"
                        >
                          <span className="text-3xl font-bold sm:text-4xl">{mr}</span>
                          <span lang="en" className="inline-flex items-center gap-2 text-sm font-semibold text-white/75 transition-colors duration-150 group-hover:text-white">
                            {en}
                            <ArrowRight size={14} className="transition-transform duration-150 group-hover:translate-x-1" aria-hidden />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-sm text-white/85">
                    <span lang="mr" className="font-semibold">५ वी ते १० वी · सेमी इंग्रजी | मराठी</span>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">SSC Board</span>
                  </div>
                </div>
              )}
            </HeroItem>
          </HeroStage>
        </div>

        <div className="border-t border-line/80 bg-white/80">
          <StaggerGroup step={0.07} className="wrap grid grid-cols-2 divide-line/80 sm:grid-cols-4 sm:divide-x">
            {facts.map(([label, value]) => (
              <StaggerItem key={label} className="py-5 pr-4 sm:px-5 sm:first:pl-0">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/55">{label}</p>
                <p className="mt-1 text-base font-extrabold text-deep sm:text-lg">{value}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="section bg-white">
        <Reveal className="wrap grid gap-10 md:grid-cols-[1fr_1.35fr] md:items-start">
          <div>
            <p className="eyebrow"><span className="h-1.5 w-1.5 rounded-full bg-burgundy" aria-hidden />Our institute</p>
            <h2 className="h2">Education That Builds Confidence.</h2>
          </div>
          <div>
            <p className="whitespace-pre-line text-lg leading-relaxed text-ink/85">{s.introText}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="btn-line" to="/about">About Us</Link>
              <Link className="link px-2" to="/faculty">Meet our educators <ArrowRight size={16} aria-hidden /></Link>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal className="max-w-2xl">
            <p className="eyebrow"><span className="h-1.5 w-1.5 rounded-full bg-burgundy" aria-hidden />Courses</p>
            <h2 className="h2">Find the Right Learning Programme</h2>
          </Reveal>
          <StaggerGroup step={0.09} className="mt-10 grid gap-5 lg:grid-cols-3">
            {PROGRAMMES.map((p) => {
              const dark = p.key === 'ssc';
              return (
                <StaggerItem key={p.key} className="flex">
                  <article
                    className={`group flex w-full flex-col rounded-lg border p-7 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 ${
                      dark
                        ? 'surface-dark border-deep bg-deep text-white shadow-[0_14px_32px_-18px_rgba(23,61,41,0.55)] hover:shadow-[0_18px_38px_-16px_rgba(23,61,41,0.65)]'
                        : 'border-line bg-white shadow-[0_1px_3px_rgba(23,61,41,0.05)] hover:border-forest/40 hover:shadow-[0_12px_28px_-14px_rgba(23,61,41,0.22)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className={`text-5xl font-extrabold tracking-tight ${dark ? 'text-white' : 'text-forest'}`}>
                        {p.range}
                      </p>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          dark ? 'bg-white/15 text-gold' : 'bg-burgundy/10 text-burgundy'
                        }`}
                      >
                        {dark ? 'Board Year' : p.classes}
                      </span>
                    </div>
                    <h3 className={`mt-5 text-xl font-bold ${dark ? '!text-white' : ''}`}>{p.name}</h3>
                    {dark && <p className="mt-0.5 text-sm font-semibold text-white/75">{p.classes}</p>}
                    <p className={`mt-3 grow text-[0.97rem] ${dark ? 'text-white/85' : 'text-ink/80'}`}>{p.text}</p>
                    <p className={`mt-6 border-t pt-4 text-sm font-medium ${dark ? 'border-white/20 text-white/80' : 'border-line text-ink/70'}`}>
                      Mathematics · Science · English · Marathi
                    </p>
                    <Link
                      to={`/courses#${p.key}`}
                      className={`mt-5 inline-flex items-center gap-2 font-bold underline decoration-2 underline-offset-4 transition-colors duration-150 ${
                        dark ? 'text-gold decoration-gold/40 hover:decoration-gold' : 'text-forest decoration-forest/35 hover:text-deep hover:decoration-deep'
                      }`}
                    >
                      Learn More
                      <ArrowRight size={16} className="transition-transform duration-150 group-hover:translate-x-1" aria-hidden />
                      <span className="sr-only">about {p.name}</span>
                    </Link>
                  </article>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      <section className="section bg-soft">
        <div className="wrap">
          <Reveal className="max-w-2xl">
            <p className="eyebrow"><span className="h-1.5 w-1.5 rounded-full bg-burgundy" aria-hidden />Why Sahyadri?</p>
            <h2 className="h2">A Better Approach to Learning.</h2>
          </Reveal>
          <StaggerList step={0.07} className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {WHY.map(([Icon, title, text]) => (
              <StaggerLi
                key={title}
                className="card p-6 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-forest/35 hover:shadow-[0_10px_24px_-14px_rgba(23,61,41,0.2)]"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-forest/10 text-forest">
                  <Icon size={22} strokeWidth={1.8} aria-hidden />
                </span>
                <h3 className="mt-4 text-lg font-bold text-deep">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/75">{text}</p>
              </StaggerLi>
            ))}
          </StaggerList>
        </div>
      </section>

      <section className="section bg-white">
        <div className="wrap">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow"><span className="h-1.5 w-1.5 rounded-full bg-burgundy" aria-hidden />Results &amp; Achievements</p>
              <h2 className="h2">Every Achievement Tells a Story.</h2>
            </div>
            <Link className="btn-line" to="/results">View All Results</Link>
          </Reveal>
          {results?.length ? (
            <StaggerGroup step={0.06} className="mt-10 grid grid-cols-2 gap-3.5 md:grid-cols-4 md:gap-5">
              {results.slice(0, 8).map((r) => (
                <StaggerItem key={r._id}><ResultCard r={r} /></StaggerItem>
              ))}
            </StaggerGroup>
          ) : (
            results && (
              <Reveal className="mt-8 flex flex-col items-start gap-4 rounded-lg border border-dashed border-[#c9c3b3] bg-ivory p-7 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-burgundy/10 text-burgundy">
                    <Award size={22} aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-deep">Verified results will be published here soon.</h3>
                    <p className="mt-1 text-sm text-ink/75">Every student name, score and photograph is verified and published only with parental consent.</p>
                  </div>
                </div>
                <Link className="btn-line shrink-0" to="/contact">Ask About Results</Link>
              </Reveal>
            )
          )}
        </div>
      </section>

      {!!faculty?.length && (
        <section className="section">
          <div className="wrap">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow"><span className="h-1.5 w-1.5 rounded-full bg-burgundy" aria-hidden />Faculty</p>
                <h2 className="h2">Learn From Dedicated Educators.</h2>
              </div>
              <Link to="/faculty" className="btn-line">Meet our faculty</Link>
            </Reveal>
            <StaggerGroup step={0.08} className="mt-10 grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4">
              {faculty.slice(0, 4).map((f) => (
                <StaggerItem key={f._id}><FacultyCard f={f} /></StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      <section className="surface-dark section bg-deep text-white">
        <div className="wrap">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">Teaching approach</p>
            <h2 className="h2 !text-white">How learning moves forward.</h2>
            <p className="mt-3 text-base text-white/75">A structured five-step cycle followed across every subject and batch.</p>
          </Reveal>
          <StaggerList ordered step={0.08} className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-3">
            {STAGES.map(([Icon, t, d], i) => (
              <StaggerLi key={t} className="relative flex flex-col">
                <div className="flex h-full flex-col rounded-lg border border-white/15 bg-white/[0.06] p-5 transition-[border-color,background-color] duration-150 ease-out hover:border-gold/50 hover:bg-white/[0.1]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-gold/15 text-gold">
                      <Icon size={20} strokeWidth={1.8} aria-hidden />
                    </span>
                    <span className="text-xs font-bold tracking-[0.12em] text-white/50">0{i + 1}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold !text-white">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">{d}</p>
                </div>
                {i < STAGES.length - 1 && (
                  <ChevronRight
                    size={16}
                    aria-hidden
                    className="pointer-events-none absolute -right-2.5 top-1/2 z-10 hidden -translate-y-1/2 text-gold/70 lg:block"
                  />
                )}
              </StaggerLi>
            ))}
          </StaggerList>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="section bg-white">
          <div className="wrap">
            <Reveal><h2 className="h2">What Parents and Students Say.</h2></Reveal>
            <StaggerGroup step={0.09} className="mt-10 grid gap-6 md:grid-cols-3">
              {reviews.map((t) => (
                <StaggerItem key={t._id}>
                  <figure className="card h-full border-t-4 border-t-burgundy p-6">
                    <blockquote className="text-base leading-relaxed text-ink/90">“{t.review}”</blockquote>
                    <figcaption className="mt-5 flex items-center gap-3 font-bold text-deep">
                      {t.photo?.url && (
                        <img src={t.photo.url} alt="" loading="lazy" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
                      )}
                      <span>
                        {t.name}
                        {t.standard && <span className="block text-xs font-medium text-ink/60">Class {t.standard}</span>}
                      </span>
                    </figcaption>
                  </figure>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="section">
          <div className="wrap">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="h2">Life at Sahyadri</h2>
              <Link className="btn-line" to="/gallery">View Gallery</Link>
            </Reveal>
            <StaggerGroup step={0.07} className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
              {gallery.map((p, i) => (
                <StaggerItem key={p._id} className={i === 0 ? 'col-span-2 row-span-2' : ''}>
                  <button
                    type="button"
                    onClick={() => box.open(i)}
                    className="group h-full w-full overflow-hidden rounded-md border border-line bg-soft"
                  >
                    <img
                      src={p.image.url}
                      alt={p.description}
                      loading="lazy"
                      width={600}
                      height={450}
                      className="aspect-[4/3] h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  </button>
                </StaggerItem>
              ))}
            </StaggerGroup>
            <Lightbox photos={gallery} {...box} />
          </div>
        </section>
      )}

      <section className="border-t border-line bg-ivory py-16 md:py-20">
        <Reveal className="wrap">
          <div className="relative flex flex-col gap-8 overflow-hidden rounded-xl border border-line border-l-4 border-l-burgundy bg-white p-7 shadow-[0_14px_36px_-22px_rgba(23,61,41,0.22)] md:flex-row md:items-center md:justify-between md:p-12">
            <svg
              aria-hidden="true"
              viewBox="0 0 220 140"
              className="pointer-events-none absolute right-0 bottom-0 hidden h-36 w-56 text-forest/[0.06] md:block"
              fill="none"
            >
              <path d="M10 130L75 42L118 98L152 58L210 130" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M52 130L75 98L98 130" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="relative max-w-xl">
              <p className="eyebrow">
                <span className="h-1.5 w-1.5 rounded-full bg-burgundy" aria-hidden />
                Free Demo Class
              </p>
              <h2 className="mt-3 text-2xl font-extrabold leading-tight text-deep sm:text-3xl md:text-4xl">
                Experience the Sahyadri Way of Learning.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-ink/75 sm:text-lg">
                Attend a demo class, meet our teachers, and see how we build strong fundamentals before deciding.
              </p>
            </div>
            <div className="relative flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link to="/book-demo" className="btn-primary">
                Book Free Demo Class
                <ArrowRight size={16} aria-hidden />
              </Link>
              {s.phones[0] && (
                <a href={tel(s.phones[0])} className="btn-line">
                  <Phone size={16} aria-hidden />
                  Call Now
                </a>
              )}
            </div>
          </div>
        </Reveal>
      </section>

      <section className="section bg-white">
        <Reveal className="wrap grid gap-10 lg:grid-cols-2 lg:items-stretch">
          <div>
            <p className="eyebrow"><span className="h-1.5 w-1.5 rounded-full bg-burgundy" aria-hidden />Visit us</p>
            <h2 className="h2 mb-6">Find us in Jamner.</h2>
            <ContactDetails />
            <Link className="btn-green mt-7" to="/contact">Send an Enquiry</Link>
          </div>
          <MapFrame />
        </Reveal>
      </section>
    </>
  );
}
