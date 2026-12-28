import { CheckCircle2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ContactDetails, MapFrame } from '../components/Contact';
import { PageHead, useSettings } from '../components/ui';
import { api, ApiError, useTitle, wa } from '../lib';

type Field = { name: string; label: string; type?: 'text' | 'tel' | 'date' | 'textarea'; options?: [string, string][]; optional?: boolean; wide?: boolean; auto?: string; min?: string; max?: string };
const opts = (...v: string[]) => v.map((x) => [x, x] as [string, string]);
const day = (n = 0) => new Date(Date.now() + n * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

function validate(fields: Field[], v: Record<string, string>) {
  const e: Record<string, string> = {};
  for (const f of fields) {
    const x = (v[f.name] ?? '').trim();
    if (!x && !f.optional) e[f.name] = `${f.label} is required`;
    else if (x && f.type === 'tel' && !/^(\+91|91|0)?[6-9]\d{9}$/.test(x.replace(/[\s-]/g, ''))) e[f.name] = 'Enter a valid 10-digit Indian mobile number';
    else if (x && f.type === 'date' && (x < f.min! || x > f.max!)) e[f.name] = 'Choose a date from today to 60 days ahead';
  }
  return e;
}

function EnquiryForm({ endpoint, fields, submit, initial = {} }: { endpoint: string; fields: Field[]; submit: string; initial?: Record<string, string> }) {
  const s = useSettings();
  const [values, setValues] = useState<Record<string, string>>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const local = validate(fields, values);
    setErrors(local); setFailure('');
    const focus = (errs: object) => (form.elements.namedItem(Object.keys(errs)[0]) as HTMLElement | null)?.focus();
    if (Object.keys(local).length) return focus(local);
    setBusy(true);
    try {
      const website = (form.elements.namedItem('website') as HTMLInputElement).value;
      setDone((await api<{ enquiryId: string }>(endpoint, 'POST', { ...values, website })).enquiryId);
    } catch (err) {
      const a = err as ApiError;
      setFailure(a.message); setErrors(a.fields); focus(a.fields);
    } finally { setBusy(false); }
  }

  if (done) return (
    <div role="status" className="border-t-4 border-forest bg-white p-7">
      <CheckCircle2 size={40} className="text-forest" aria-hidden />
      <h2 className="mt-4 text-2xl font-bold">Thank you. We have received your enquiry.</h2>
      <p className="mt-2">Your reference number is <strong className="whitespace-nowrap">{done}</strong>. We will contact you on the number you gave.</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        {s.whatsapp && <a className="btn-green" target="_blank" rel="noreferrer" href={wa(s.whatsapp, `Hello, I have sent an enquiry on your website. Reference: ${done}`)}>Continue on WhatsApp</a>}
        <Link className="btn-line" to="/">Back to Home</Link>
      </div>
    </div>
  );

  return (
    <form onSubmit={send} noValidate className="grid gap-5 border border-line bg-white p-5 sm:grid-cols-2 sm:p-8">
      {fields.map((f) => {
        const props = {
          id: f.name, name: f.name, className: 'field', value: values[f.name] ?? '', required: !f.optional, autoComplete: f.auto,
          'aria-invalid': !!errors[f.name], 'aria-describedby': errors[f.name] ? `${f.name}-error` : undefined,
          onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [f.name]: e.target.value })),
        };
        return (
          <div key={f.name} className={f.wide ? 'sm:col-span-2' : ''}>
            <label htmlFor={f.name} className="label">{f.label}{f.optional && <span className="font-normal text-ink/60"> (optional)</span>}</label>
            {f.options ? <select {...props}><option value="">Select</option>{f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              : f.type === 'textarea' ? <textarea {...props} rows={4} maxLength={1000} />
              : <input {...props} type={f.type ?? 'text'} inputMode={f.type === 'tel' ? 'numeric' : undefined} min={f.min} max={f.max} />}
            {errors[f.name] && <p id={`${f.name}-error`} className="mt-1 text-sm font-semibold text-burgundy">{errors[f.name]}</p>}
          </div>
        );
      })}
      <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {failure && <p role="alert" className="border-l-4 border-burgundy bg-ivory p-4 sm:col-span-2">{failure}</p>}
      <div className="sm:col-span-2">
        <button className="btn-primary w-full sm:w-auto" disabled={busy}>{busy ? 'Sending…' : submit}</button>
        <p className="mt-3 text-sm text-ink/65">We use these details only to respond to your enquiry. <Link className="underline" to="/privacy-policy">Privacy Policy</Link></p>
      </div>
    </form>
  );
}

export function BookDemo() {
  useTitle('Book a Free Demo Class');
  const [params] = useSearchParams();
  const fields: Field[] = [
    { name: 'studentName', label: 'Student name' }, { name: 'parentName', label: 'Parent/Guardian name', auto: 'name' },
    { name: 'mobile', label: 'Mobile number', type: 'tel', auto: 'tel' },
    { name: 'standard', label: 'Current standard', options: [5, 6, 7, 8, 9, 10].map((n) => [String(n), `${n}th`]) },
    { name: 'medium', label: 'Preferred medium', options: opts('Marathi', 'Semi-English') },
    { name: 'subject', label: 'Preferred subject', options: opts('Mathematics', 'Science', 'English', 'Marathi', 'All Subjects') },
    { name: 'demoDate', label: 'Preferred demo date', type: 'date', min: day(), max: day(60), wide: true },
    { name: 'message', label: 'Additional message', type: 'textarea', optional: true, wide: true },
  ];
  return (
    <>
      <PageHead eyebrow="Free demo class" title="Book a Demo Class">Attend a class, meet the teachers and then decide.</PageHead>
      <div className="wrap section grid gap-12 lg:grid-cols-[1.6fr_1fr]">
        <EnquiryForm endpoint="/enquiries/demo" fields={fields} submit="Request Demo Class" initial={{ standard: params.get('standard') ?? '' }} />
        <aside>
          <h2 className="text-xl font-bold">What happens next</h2>
          <ol className="mt-4">{['We receive your request.', 'We call you to confirm the date and time.', 'Your child attends the demo class.'].map((t, i) => <li key={t} className="flex gap-4 border-t border-line py-4"><b className="text-forest">0{i + 1}</b>{t}</li>)}</ol>
          <Link to="/contact" className="link mt-4">Prefer to call? See contact details</Link>
        </aside>
      </div>
    </>
  );
}

export function ContactPage() {
  useTitle('Contact Us');
  const s = useSettings();
  return (
    <>
      <PageHead eyebrow="Contact Us" title="Talk to us">{s.instituteName}, Jamner. Call, message or write to us about admissions.</PageHead>
      <div className="wrap section grid gap-12 lg:grid-cols-2">
        <ContactDetails />
        <div><h2 className="mb-4 text-2xl font-bold">Send an enquiry</h2>
          <EnquiryForm endpoint="/enquiries/contact" submit="Send Enquiry" fields={[
            { name: 'name', label: 'Your name', auto: 'name' }, { name: 'mobile', label: 'Mobile number', type: 'tel', auto: 'tel' },
            { name: 'message', label: 'Message', type: 'textarea', wide: true }]} />
        </div>
      </div>
      <div className="wrap h-[28rem] pb-16"><MapFrame /></div>
    </>
  );
}
