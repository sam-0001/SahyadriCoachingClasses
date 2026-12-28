import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { prettyPhone, tel, wa } from '../lib';
import { useSettings } from './ui';

export function ContactDetails() {
  const s = useSettings();
  const Row = ({ icon: Icon, title, children }: { icon: typeof Phone; title: string; children: React.ReactNode }) => (
    <div className="flex gap-4 border-b border-line/80 py-4 last:border-b-0">
      <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-forest/10 text-forest">
        <Icon size={19} aria-hidden />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-bold uppercase tracking-[0.14em] text-ink/60">{title}</dt>
        <dd className="mt-1 text-ink">{children}</dd>
      </div>
    </div>
  );
  return (
    <dl className="card px-5 py-2 sm:px-6">
      <Row icon={MapPin} title="Address">
        <p className="font-medium text-deep">{s.address}</p>
        <span lang="mr" className="mt-1 block text-sm text-ink/70">{s.addressMr}</span>
      </Row>
      <Row icon={Phone} title="Phone">
        <div className="flex flex-wrap gap-2 pt-0.5">
          {s.phones.map((p) => (
            <a
              key={p}
              href={tel(p)}
              className="inline-flex min-h-10 items-center rounded-md border border-line bg-ivory px-3 py-1.5 text-sm font-bold text-deep transition-colors hover:border-forest hover:bg-white"
            >
              +91 {prettyPhone(p)}
            </a>
          ))}
        </div>
      </Row>
      {s.whatsapp && (
        <Row icon={MessageCircle} title="WhatsApp">
          <a className="link" href={wa(s.whatsapp)} target="_blank" rel="noreferrer">
            +91 {prettyPhone(s.whatsapp)}
          </a>
        </Row>
      )}
      {s.email && (
        <Row icon={Mail} title="Email">
          <a className="link break-all" href={`mailto:${s.email}`}>{s.email}</a>
        </Row>
      )}
      <Row icon={Clock} title="Opening hours">
        <span className="whitespace-pre-line">{s.hours || 'Please call us to confirm batch timings.'}</span>
      </Row>
    </dl>
  );
}

export function MapFrame() {
  const s = useSettings();
  const q = encodeURIComponent(s.mapQuery || s.address);
  return (
    <div className="flex h-full flex-col">
      <div className="card grow overflow-hidden p-0">
        <iframe
          title={`Map showing ${s.instituteName}`}
          src={`https://maps.google.com/maps?q=${q}&z=16&output=embed`}
          loading="lazy"
          className="min-h-80 h-full w-full bg-soft"
        />
      </div>
      <a
        className="link mt-3 self-start text-sm"
        href={`https://www.google.com/maps/search/?api=1&query=${q}`}
        target="_blank"
        rel="noreferrer"
      >
        Open in Google Maps <ExternalLink size={14} aria-hidden />
      </a>
    </div>
  );
}
