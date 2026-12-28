import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHead, useSettings } from '../components/ui';
import { prettyPhone, tel, useTitle } from '../lib';

export function About() {
  useTitle('About Us');
  const s = useSettings();
  const values = [
    ['Fundamentals first', 'Strong basics make each new chapter easier. We do not move on by skipping what a student has not understood.'],
    ['Concepts over rote', 'Students are encouraged to ask why, explain answers in their own words and apply ideas to new questions.'],
    ['Attention to each student', 'Every student learns at a different pace. Doubts are welcomed and followed up.'],
    ['Consistency', 'Regular attendance, practice and assessment matter more than last-minute effort.'],
  ];
  return (
    <>
      <PageHead eyebrow="About Us" title="A coaching institute in Jamner, for Classes 5th to 10th">
        <span lang="mr" className="text-2xl font-bold text-navy">ज्ञानं परमं ध्येयम्</span>
        <p className="mt-1 text-base text-ink/75">“Knowledge is the highest goal.”</p>
      </PageHead>
      <div className="wrap section grid gap-12 md:grid-cols-[1fr_1.4fr] md:items-center">
        <div className="card mx-auto w-full max-w-sm p-6">
          <img src={s.logoUrl} alt={`${s.instituteName} logo`} width={420} height={413} className="w-full" />
        </div>
        <p className="whitespace-pre-line text-lg leading-relaxed text-ink/85 md:text-xl">{s.introText}</p>
      </div>
      <section className="section bg-white">
        <div className="wrap">
          <h2 className="h2">What we hold to</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-2">
            {values.map(([t, d], i) => (
              <li key={t} className="card p-6">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-burgundy/10 text-xs font-extrabold text-burgundy">
                  0{i + 1}
                </span>
                <h3 className="mt-4 text-xl font-bold text-deep">{t}</h3>
                <p className="mt-2 leading-relaxed text-ink/80">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/faculty" className="btn-green">Meet our faculty</Link>
            <Link to="/courses" className="btn-line">See courses</Link>
          </div>
        </div>
      </section>
    </>
  );
}

export function Faqs() {
  useTitle('FAQs');
  const s = useSettings();
  const items = [
    ['Which classes do you teach?', 'Classes 5th to 10th.'],
    ['Which mediums are available?', 'Marathi and Semi-English.'],
    ['Which subjects are taught?', 'Mathematics, Science, English and Marathi. Please ask us which subjects are running for your class.'],
    ['Is the demo class free?', 'Yes. Send a request from the Book a Demo page and we will call to confirm the date and time.'],
    ['What are the fees and batch timings?', 'These depend on the class. Please call us or check the page for your class.'],
    ['Where are the classes held?', s.address],
    ['How do I apply for admission?', 'Call us, send an enquiry on the Contact page, or visit the institute.'],
  ];
  return (
    <>
      <PageHead eyebrow="FAQs" title="Common questions">
        Can’t find your answer? Call{' '}
        {s.phones[0] && <a className="link" href={tel(s.phones[0])}>+91 {prettyPhone(s.phones[0])}</a>}.
      </PageHead>
      <div className="wrap section max-w-3xl">
        <div className="grid gap-3">
          {items.map(([q, a]) => (
            <details key={q} className="card group overflow-hidden">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-bold text-deep transition-colors hover:bg-soft/60 sm:text-lg">
                <span>{q}</span>
                <Plus size={18} aria-hidden className="shrink-0 text-burgundy transition-transform duration-200 group-open:rotate-45" />
              </summary>
              <p className="border-t border-line/70 px-5 py-4 leading-relaxed text-ink/80">{a}</p>
            </details>
          ))}
        </div>
        <Link to="/book-demo" className="btn-primary mt-10">Book a Free Demo Class</Link>
      </div>
    </>
  );
}

function Legal({ title, sections }: { title: string; sections: [string, string][] }) {
  useTitle(title);
  const s = useSettings();
  return (
    <>
      <PageHead eyebrow={s.instituteName} title={title} />
      <article className="wrap max-w-3xl py-12">
        <div className="card divide-y divide-line px-6 py-2 sm:px-8">
          {sections.map(([h, t]) => (
            <section key={h} className="py-6">
              <h2 className="text-xl font-bold text-deep">{h}</h2>
              <p className="mt-2 leading-relaxed text-ink/80">{t}</p>
            </section>
          ))}
          <section className="py-6">
            <h2 className="text-xl font-bold text-deep">Contact</h2>
            <p className="mt-2 leading-relaxed text-ink/80">
              {s.address}. Phone: {s.phones.map((p) => `+91 ${prettyPhone(p)}`).join(', ')}.
            </p>
            <Link to="/contact" className="link mt-3">Contact us</Link>
          </section>
        </div>
      </article>
    </>
  );
}

export const Privacy = () => <Legal title="Privacy Policy" sections={[
  ['What we collect', 'When you use our forms we collect the names, mobile number, class, medium, subject, preferred date and message that you enter.'],
  ['Why we collect it', 'Only to respond to your enquiry, arrange demo classes and handle admissions. We do not sell this information.'],
  ['Who can see it', 'Authorised staff of the institute. Service providers that host this website and its database process it on our behalf.'],
  ['Students’ information', 'Forms about a student should be filled in by a parent or guardian. A student’s name, photograph or results are published only with parental consent, and will be removed on request.'],
  ['Cookies and maps', 'Public pages set no advertising or tracking cookies. The embedded Google Map is provided by Google and is subject to Google’s privacy policy.'],
  ['Your choices', 'You may ask us to see, correct or delete the information you gave, or to withdraw consent for publication.'],
]} />;

export const Terms = () => <Legal title="Terms & Conditions" sections={[
  ['Website information', 'We try to keep course and contact information accurate. Please confirm fees, timings and availability with the institute before relying on them.'],
  ['Enquiries and demo classes', 'Submitting a form is a request and does not confirm admission or a demo slot. We will contact you to confirm.'],
  ['Results', 'Past results describe the students concerned. They do not guarantee the result of any other student.'],
  ['Content', 'The logo, text and photographs on this website belong to the institute or their owners and may not be reused without permission.'],
  ['Acceptable use', 'Do not submit false information, send spam or attempt to disrupt the website.'],
]} />;
