import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Mail, Menu, MessageCircle, Phone, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { useDB } from '@/lib/store';
import { telLink, waLink } from '@/lib/format';

const PROPERTY_LINKS = [
  { to: '/properties', label: 'All properties', desc: 'Browse every listing' },
  { to: '/buy', label: 'Buy', desc: 'Homes and investments for sale' },
  { to: '/rent', label: 'Rent', desc: 'Annual residential & commercial leases' },
  { to: '/featured', label: 'Featured', desc: 'Our signature collection' },
];
const LINKS = [
  { to: '/sell', label: 'Sell' },
  { to: '/services', label: 'Services' },
  { to: '/agents', label: 'Agents' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Header() {
  const { company } = useDB();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [dd, setDd] = useState(false);
  const loc = useLocation();
  const ddTimer = useRef<number>();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    setOpen(false);
    setDd(false);
  }, [loc.pathname, loc.search]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [open]);

  const propActive = ['/properties', '/buy', '/rent', '/featured'].some((p) => loc.pathname.startsWith(p));
  const wa = waLink(company.whatsapp, `Hello ${company.name}, I would like to know more about your properties.`);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50" data-site-header>
        {/* utility bar */}
        <div className={`overflow-hidden bg-ink text-pearl/75 transition-[max-height] duration-500 ${scrolled ? 'max-h-0' : 'max-h-10'}`}>
          <div className="container-site flex h-9 items-center justify-between text-[12.5px]">
            <div className="flex items-center gap-5">
              <a href={telLink(company.phone)} className="flex items-center gap-1.5 hover:text-gold"><Phone className="h-3.5 w-3.5 text-gold" />{company.phone}</a>
              <a href={`mailto:${company.email}`} className="hidden items-center gap-1.5 hover:text-gold sm:flex"><Mail className="h-3.5 w-3.5 text-gold" />{company.email}</a>
            </div>
            <span className="hidden tracking-wide md:block">{company.hours} · {company.address}</span>
          </div>
        </div>
        {/* main bar */}
        <div className={`border-b transition-all duration-500 ${scrolled ? 'border-ink/10 bg-white shadow-[0_10px_30px_-20px_rgba(0,0,0,.35)]' : 'border-transparent bg-white'}`}>
          <div className={`container-site flex items-center justify-between gap-6 transition-all duration-500 ${scrolled ? 'h-[70px]' : 'h-[84px]'}`}>
            <Logo height={scrolled ? 54 : 66} className="transition-all duration-500" />
            <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
              <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Home</NavLink>
              <div
                className="relative"
                onMouseEnter={() => { clearTimeout(ddTimer.current); setDd(true); }}
                onMouseLeave={() => { ddTimer.current = window.setTimeout(() => setDd(false), 140); }}
              >
                <button className={`nav-link flex items-center gap-1 ${propActive ? 'active' : ''}`} aria-expanded={dd} aria-haspopup="true" onClick={() => setDd((v) => !v)}>
                  Properties <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${dd ? 'rotate-180' : ''}`} />
                </button>
                <div className={`absolute left-1/2 top-full w-[320px] -translate-x-1/2 pt-4 transition-all duration-300 ${dd ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'}`}>
                  <div className="overflow-hidden rounded-2xl bg-white p-2 shadow-lux ring-1 ring-ink/5">
                    {PROPERTY_LINKS.map((l) => (
                      <Link key={l.to} to={l.to} className="group flex flex-col rounded-xl px-4 py-3 transition hover:bg-pearl">
                        <span className="text-[14px] font-semibold text-ink group-hover:text-gold-deep">{l.label}</span>
                        <span className="text-[12.5px] text-mute">{l.desc}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
              {LINKS.map((l) => (
                <NavLink key={l.to} to={l.to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>{l.label}</NavLink>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <a href={wa} target="_blank" rel="noreferrer" className="btn-gold hidden h-11 items-center gap-2 rounded-full px-5 text-[13.5px] font-semibold text-ink shadow-gold transition hover:-translate-y-0.5 sm:inline-flex">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
              <button className="grid h-11 w-11 place-items-center rounded-full border border-ink/10 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 animate-fadeIn bg-ink/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[min(380px,88vw)] animate-drawer flex-col bg-white">
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <Logo height={52} />
              <button className="grid h-11 w-11 place-items-center rounded-full border border-ink/10" onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-4" aria-label="Mobile">
              {[{ to: '/', label: 'Home' }, ...PROPERTY_LINKS.map((l) => ({ to: l.to, label: l.label === 'All properties' ? 'All properties' : `${l.label} properties` })), ...LINKS].map((l, i) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === '/'}
                  style={{ animationDelay: `${80 + i * 40}ms` }}
                  className={({ isActive }) => `flex animate-fadeUp items-center justify-between border-b border-ink/5 py-3.5 font-display text-[22px] ${isActive ? 'text-gold-deep' : 'text-ink'}`}
                >
                  {l.label}
                  <span className="h-px w-6 bg-gold/60" />
                </NavLink>
              ))}
            </nav>
            <div className="space-y-2 border-t border-ink/10 p-5">
              <a href={wa} target="_blank" rel="noreferrer" className="btn-gold flex h-12 items-center justify-center gap-2 rounded-full font-semibold text-ink"><MessageCircle className="h-4 w-4" /> Chat on WhatsApp</a>
              <a href={telLink(company.phone)} className="flex h-12 items-center justify-center gap-2 rounded-full border border-ink/15 font-semibold"><Phone className="h-4 w-4" /> {company.phone}</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
