import { AlertCircle, CheckCircle2, Loader2, MessageCircle, Phone } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ContactDetails, MapFrame } from '../components/Contact';
import { PageHead, useSettings } from '../components/ui';
import { api, ApiError, prettyPhone, tel, useTitle, wa } from '../lib';

type Field = {
  name: string;
  label: string;
  type?: 'text' | 'tel' | 'date' | 'textarea';
  options?: [string, string][];
  optional?: boolean;
  wide?: boolean;
  auto?: string;
  hint?: string;
  min?: string;
  max?: string;
};

const opts = (...v: string[]) => v.map((x) => [x, x] as [string, string]);
const day = (n = 0) => new Date(Date.now() + n * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

function validate(fields: Field[], v: Record<string, string>) {
  const e: Record<string, string> = {};
  for (const f of fields) {
    const x = (v[f.name] ?? '').trim();
    if (!x && !f.optional) e[f.name] = `${f.label} is required`;
    else if (x && f.type === 'tel' && !/^(\+91|91|0)?[6-9]\d{9}$/.test(x.replace(/[\s-]/g, ''))) {
      e[f.name] = 'Enter a valid 10-digit Indian mobile number';
    } else if (x && f.type === 'date' && (x < f.min! || x > f.max!)) {
      e[f.name] = 'Choose a date from today to 60 days ahead';
    }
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
    setErrors(local);
    setFailure('');
    const focus = (errs: object) => {
      const k = Object.keys(errs)[0];
      if (k) (form.elements.namedItem(k) as HTMLElement | null)?.focus();
    };
    if (Object.keys(local).length) return focus(local);
    setBusy(true);
    try {
      const website = (form.elements.namedItem('website') as HTMLInputElement).value;
      setDone((await api<{ enquiryId: string }>(endpoint, 'POST', { ...values, website })).enquiryId);
    } catch (err) {
      const a = err as ApiError;
      setFailure(a.message);
      setErrors(a.fields);
      focus(a.fields);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div role="status" className="card border-t-4 border-t-forest p-7 sm:p-8">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-forest/10 text-forest">
          <CheckCircle2 size={28} aria-hidden />
        </span>
        <h2 className="mt-4 text-2xl font-extrabold text-deep">Thank you! Your enquiry is received.</h2>
        <p className="mt-2 text-ink/80">
          Your reference number is{' '}
          <strong className="inline-block rounded bg-soft px-2 py-0.5 font-mono text-sm text-deep">{done}</strong>.
          We will call you shortly on the mobile number you shared.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {s.whatsapp && (
            <a
              className="btn-green"
              target="_blank"
              rel="noreferrer"
              href={wa(s.whatsapp, `Hello, I have sent an enquiry on your website. Reference: ${done}`)}
            >
              <MessageCircle size={16} aria-hidden />
              Continue on WhatsApp
            </a>
          )}
          <Link className="btn-line" to="/">Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={send} noValidate className="card grid gap-5 p-5 sm:grid-cols-2 sm:p-8">
      {fields.map((f) => {
        const describedBy = [f.hint ? `${f.name}-hint` : '', errors[f.name] ? `${f.name}-error` : ''].filter(Boolean).join(' ') || undefined;
        const props = {
          id: f.name,
          name: f.name,
          className: 'field',
          value: values[f.name] ?? '',
          required: !f.optional,
          autoComplete: f.auto,
          'aria-invalid': !!errors[f.name],
          'aria-describedby': describedBy,
          onChange: (e: { target: { value: string } }) => {
            const val = e.target.value;
            setValues((v) => ({ ...v, [f.name]: val }));
            if (errors[f.name]) setErrors((er) => { const n = { ...er }; delete n[f.name]; return n; });
          },
        };
        return (
          <div key={f.name} className={f.wide ? 'sm:col-span-2' : ''}>
            <label htmlFor={f.name} className="label">
              {f.label}
              {f.optional && <span className="font-normal text-ink/55"> (optional)</span>}
            </label>
            {f.options ? (
              <select {...props}>
                <option value="">Select</option>
                {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ) : f.type === 'textarea' ? (
              <textarea {...props} rows={4} maxLength={1000} />
            ) : (
              <input {...props} type={f.type ?? 'text'} inputMode={f.type === 'tel' ? 'numeric' : undefined} min={f.min} max={f.max} />
            )}
            {f.hint && !errors[f.name] && (
              <p id={`${f.name}-hint`} className="mt-1 text-xs text-ink/60">{f.hint}</p>
            )}
            {errors[f.name] && (
              <p id={`${f.name}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-burgundy">
                <AlertCircle size={14} className="shrink-0" aria-hidden />
                <span>{errors[f.name]}</span>
              </p>
            )}
          </div>
        );
      })}
      <div className="hidden" aria-hidden="true">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {failure && (
        <p role="alert" className="flex items-start gap-2.5 rounded-md border border-burgundy/30 border-l-4 border-l-burgundy bg-burgundy/[0.04] p-4 text-sm font-medium text-burgundy sm:col-span-2">
          <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden />
          <span>{failure}</span>
        </p>
      )}
      <div className="sm:col-span-2">
        <button className="btn-primary w-full sm:w-auto" disabled={busy}>
          {busy && <Loader2 size={16} className="animate-spin" aria-hidden />}
          {busy ? 'Sending…' : submit}
        </button>
        <p className="mt-3 text-xs text-ink/65">
          We use these details only to respond to your enquiry. <Link className="underline underline-offset-2 hover:text-deep" to="/privacy-policy">Privacy Policy</Link>
        </p>
      </div>
    </form>
  );
}

export function BookDemo() {
  useTitle('Book a Free Demo Class');
  const s = useSettings();
  const [params] = useSearchParams();
  const fields: Field[] = [
    { name: 'studentName', label: 'Student name' },
    { name: 'parentName', label: 'Parent/Guardian name', auto: 'name' },
    { name: 'mobile', label: 'Mobile number', type: 'tel', auto: 'tel', hint: '10-digit Indian mobile number' },
    { name: 'standard', label: 'Current standard', options: [5, 6, 7, 8, 9, 10].map((n) => [String(n), `${n}th`]) },
    { name: 'medium', label: 'Preferred medium', options: opts('Marathi', 'Semi-English') },
    { name: 'subject', label: 'Preferred subject', options: opts('Mathematics', 'Science', 'English', 'Marathi', 'All Subjects') },
    { name: 'demoDate', label: 'Preferred demo date', type: 'date', min: day(), max: day(60), wide: true },
    { name: 'message', label: 'Additional message', type: 'textarea', optional: true, wide: true },
  ];
  return (
    <>
      <PageHead eyebrow="Free demo class" title="Book a Demo Class">
        Attend a class, meet the teachers and then decide.
      </PageHead>
      <div className="wrap section grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <EnquiryForm endpoint="/enquiries/demo" fields={fields} submit="Request Demo Class" initial={{ standard: params.get('standard') ?? '' }} />
        <aside className="flex flex-col gap-5">
          <div className="card p-6">
            <h2 className="text-lg font-extrabold text-deep">What happens next</h2>
            <ol className="mt-4 divide-y divide-line/80">
              {['We receive your demo class request.', 'We call you to confirm the date and batch time.', 'Your child attends the free demo class.'].map((t, i) => (
                <li key={t} className="flex items-start gap-3.5 py-3.5 first:pt-1 last:pb-1">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest/10 text-xs font-extrabold text-forest">
                    {i + 1}
                  </span>
                  <span className="text-sm leading-relaxed text-ink/85">{t}</span>
                </li>
              ))}
            </ol>
          </div>
          {s.phones[0] && (
            <div className="card border-l-4 border-l-forest p-6">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/60">Prefer to talk now?</p>
              <a href={tel(s.phones[0])} className="mt-2 inline-flex items-center gap-2 text-lg font-extrabold text-deep hover:text-forest">
                <Phone size={18} className="text-forest" aria-hidden />
                +91 {prettyPhone(s.phones[0])}
              </a>
              {s.whatsapp && (
                <a href={wa(s.whatsapp)} target="_blank" rel="noreferrer" className="btn-line mt-4 w-full">
                  <MessageCircle size={16} aria-hidden />
                  Message on WhatsApp
                </a>
              )}
            </div>
          )}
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
      <PageHead eyebrow="Contact Us" title="Talk to us">
        {s.instituteName}, Jamner. Call, message or write to us about admissions.
      </PageHead>
      <div className="wrap section grid gap-10 lg:grid-cols-2 lg:items-start">
        <ContactDetails />
        <div>
          <h2 className="mb-4 text-2xl font-extrabold">Send an enquiry</h2>
          <EnquiryForm
            endpoint="/enquiries/contact"
            submit="Send Enquiry"
            fields={[
              { name: 'name', label: 'Your name', auto: 'name' },
              { name: 'mobile', label: 'Mobile number', type: 'tel', auto: 'tel', hint: '10-digit Indian mobile number' },
              { name: 'message', label: 'Message', type: 'textarea', wide: true },
            ]}
          />
        </div>
      </div>
      <div className="wrap h-[28rem] pb-16"><MapFrame /></div>
    </>
  );
}
