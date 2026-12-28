import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { prettyPhone, tel, wa } from '../lib';
import { useSettings } from './ui';

export function ContactDetails() {
  const s = useSettings();
  const Row = ({ icon: Icon, title, children }: { icon: typeof Phone; title: string; children: React.ReactNode }) => (
    <div className="flex gap-4 border-b border-line py-4"><Icon className="mt-1 shrink-0 text-forest" size={20} aria-hidden />
      <div><dt className="text-sm font-bold text-deep">{title}</dt><dd>{children}</dd></div></div>
  );
  return (
    <dl>
      <Row icon={MapPin} title="Address">{s.address}<span lang="mr" className="mt-1 block text-ink/70">{s.addressMr}</span></Row>
      <Row icon={Phone} title="Phone">{s.phones.map((p) => <a key={p} href={tel(p)} className="mr-4 inline-block py-1 font-semibold hover:underline">+91 {prettyPhone(p)}</a>)}</Row>
      {s.whatsapp && <Row icon={MessageCircle} title="WhatsApp"><a className="link" href={wa(s.whatsapp)} target="_blank" rel="noreferrer">+91 {prettyPhone(s.whatsapp)}</a></Row>}
      {s.email && <Row icon={Mail} title="Email"><a className="link" href={`mailto:${s.email}`}>{s.email}</a></Row>}
      <Row icon={Clock} title="Opening hours"><span className="whitespace-pre-line">{s.hours || 'Please call us to confirm timings.'}</span></Row>
    </dl>
  );
}

export function MapFrame() {
  const s = useSettings();
  const q = encodeURIComponent(s.mapQuery || s.address);
  return (
    <div className="flex h-full flex-col">
      <iframe title={`Map showing ${s.instituteName}`} src={`https://maps.google.com/maps?q=${q}&z=16&output=embed`} loading="lazy" className="min-h-80 w-full grow border border-line bg-soft" />
      <a className="link mt-3 self-start text-sm" href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noreferrer">Open in Google Maps</a>
    </div>
  );
}
