import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Facebook, Instagram, Linkedin, Youtube } from '@/components/ui/BrandIcons';
import { Logo } from '@/components/ui/Logo';
import { useDB } from '@/lib/store';
import { telLink } from '@/lib/format';

export function Footer() {
  const { company, locations, settings } = useDB();
  const year = new Date().getFullYear();
  const cols = [
    { title: 'Properties', links: [['/properties', 'All properties'], ['/buy', 'Buy'], ['/rent', 'Rent'], ['/featured', 'Featured'], ['/sell', 'Sell your property']] },
    { title: 'Company', links: [['/about', 'About us'], ['/services', 'Our services'], ['/agents', 'Our agents'], ['/contact', 'Contact'], ['/privacy', 'Privacy policy']] },
  ];
  const socials = [
    [company.socials.instagram, Instagram, 'Instagram'], [company.socials.linkedin, Linkedin, 'LinkedIn'],
    [company.socials.facebook, Facebook, 'Facebook'], [company.socials.youtube, Youtube, 'YouTube'],
  ] as const;
  return (
    <footer className="relative overflow-hidden bg-ink text-pearl/70">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[900px] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
      <div className="container-site relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo plaque height={84} eager={false} />
          <p className="mt-6 max-w-sm text-[14.5px] leading-relaxed">{company.tagline} A Dubai real estate brokerage for buyers, sellers, tenants and investors.</p>
          <div className="mt-6 flex gap-2">
            {socials.filter(([u]) => u).map(([u, Icon, label]) => (
              <a key={label} href={u} target="_blank" rel="noreferrer" aria-label={label} className="grid h-10 w-10 place-items-center rounded-full border border-white/10 text-pearl/70 transition hover:border-gold hover:text-gold">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="mb-5 font-display text-lg text-white">{c.title}</h3>
            <ul className="space-y-3 text-[14.5px]">
              {c.links.map(([to, l]) => (
                <li key={to}><Link to={to} className="transition hover:text-gold">{l}</Link></li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h3 className="mb-5 font-display text-lg text-white">Get in touch</h3>
          <ul className="space-y-4 text-[14.5px]">
            <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{company.address}</li>
            <li><a href={telLink(company.phone)} className="flex gap-3 hover:text-gold"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{company.phone}</a></li>
            <li><a href={`mailto:${company.email}`} className="flex gap-3 break-all hover:text-gold"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{company.email}</a></li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-x-3 gap-y-1 text-[12.5px] text-pearl/45">
            {locations.slice(0, 6).map((l) => (
              <Link key={l.id} to={`/properties?location=${l.id}`} className="hover:text-gold">{l.name}</Link>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-site flex flex-col gap-2 py-6 text-[12.5px] text-pearl/45 md:flex-row md:items-center md:justify-between">
          <p>© {year} {company.name}. All rights reserved.{company.licence ? ` · ${company.licence}` : ''}</p>
          {settings.showDemoNotice && <p>Listings, agents and reviews shown are demonstration content.</p>}
          <p>
            Crafted by <span className="text-gold">KorvenzaTech</span> · <Link to="/admin" className="hover:text-gold">Admin</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
