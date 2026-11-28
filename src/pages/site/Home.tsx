import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Award, Bath, BedDouble, Building, Building2, ChevronDown, Gem, Handshake, KeyRound, LineChart,
  MapPin, Maximize2, MessageCircle, Phone, Quote, Search, ShieldCheck, Sparkles, Waves,
} from 'lucide-react';
import { useDB, isPublic } from '@/lib/store';
import { bedsLabel, num, priceLabel, telLink, waLink } from '@/lib/format';
import { IMG, sized } from '@/lib/images';
import { useReveal } from '@/lib/motion';
import { useDocumentTitle } from '@/lib/hooks';
import { CinematicHero } from '@/components/site/CinematicHero';
import { SplitText } from '@/components/site/SplitText';
import { SectionHeading } from '@/components/site/Section';
import { PropertyCard } from '@/components/site/PropertyCard';
import { Img } from '@/components/ui/Img';
import { ButtonLink, btnClass } from '@/components/ui/Button';
import type { Property } from '@/lib/types';

function HeroSearch() {
  const { locations, categories } = useDB();
  const nav = useNavigate();
  const [tab, setTab] = useState<'buy' | 'rent' | 'sell'>('buy');
  const [f, setF] = useState({ location: '', category: '', beds: '', max: '' });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (tab === 'sell') return nav('/sell');
    const q = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]);
    nav(`/${tab}${q.toString() ? `?${q}` : ''}`);
  };
  const maxOptions = tab === 'buy' ? [1000000, 2500000, 5000000, 10000000, 25000000, 50000000] : [100000, 150000, 250000, 400000, 800000, 1200000];
  const sel = 'h-12 w-full appearance-none rounded-xl border border-ink/10 bg-white pl-4 pr-9 text-[14.5px] text-ink outline-none select-chevron bg-no-repeat bg-[length:14px] bg-[right_12px_center] focus:border-gold';
  return (
    <form onSubmit={submit} className="w-full rounded-2xl bg-white/95 p-3 shadow-lux ring-1 ring-white/40 backdrop-blur-md sm:p-4" aria-label="Property search" data-hero-search>
      <div className="mb-3 flex w-full gap-1 rounded-full bg-pearl p-1 sm:w-max" role="tablist">
        {(['buy', 'rent', 'sell'] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`h-9 flex-1 rounded-full px-6 text-[12.5px] font-bold uppercase tracking-[.16em] transition ${tab === t ? 'bg-ink text-gold shadow' : 'text-ink/60 hover:text-ink'}`}>
            {t}
          </button>
        ))}
      </div>
      {tab === 'sell' ? (
        <div className="flex flex-col items-start gap-3 px-1 pb-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14.5px] text-ink/70">Get a complimentary valuation and a tailored marketing plan for your property.</p>
          <button className={btnClass('gold', 'md', 'shrink-0')} type="submit">Request valuation <ArrowRight className="h-4 w-4" /></button>
        </div>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_.8fr_1fr_auto]">
          <label className="sr-only" htmlFor="hs-loc">Location</label>
          <select id="hs-loc" className={sel} value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })}>
            <option value="">All locations</option>
            {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <label className="sr-only" htmlFor="hs-cat">Property type</label>
          <select id="hs-cat" className={sel} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
            <option value="">Any type</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <label className="sr-only" htmlFor="hs-beds">Bedrooms</label>
          <select id="hs-beds" className={sel} value={f.beds} onChange={(e) => setF({ ...f, beds: e.target.value })}>
            <option value="">Beds</option>
            {[1, 2, 3, 4, 5].map((b) => <option key={b} value={b}>{b}+</option>)}
          </select>
          <label className="sr-only" htmlFor="hs-max">Max price</label>
          <select id="hs-max" className={sel} value={f.max} onChange={(e) => setF({ ...f, max: e.target.value })}>
            <option value="">Max price</option>
            {maxOptions.map((m) => <option key={m} value={m}>AED {num(m)}{tab === 'rent' ? '/yr' : ''}</option>)}
          </select>
          <button type="submit" className={btnClass('gold', 'md', 'h-12 w-full lg:w-auto lg:px-7')}><Search className="h-4 w-4" /> Search</button>
        </div>
      )}
    </form>
  );
}

/* Cinematic featured showcase: curtain image transitions, parallax depth, auto-advance. */
function Showcase({ items }: { items: Property[] }) {
  const { locations, categories } = useDB();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = items.length;
  useEffect(() => {
    if (paused || n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), 6500);
    return () => clearTimeout(t);
  }, [i, paused, n]);
  if (!n) return null;
  const p = items[i % n];
  const loc = locations.find((l) => l.id === p.locationId);
  const cat = categories.find((c) => c.id === p.categoryId);
  const go = (d: number) => setI((x) => (x + d + n) % n);
  return (
    <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }} data-showcase>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-ink-3 sm:aspect-[16/10] lg:aspect-[21/10]">
        {items.map((it, k) => (
          <div
            key={it.id}
            className="absolute inset-0 transition-[clip-path,transform,opacity] duration-[1400ms] ease-[cubic-bezier(.77,0,.18,1)]"
            style={{ clipPath: k === i ? 'inset(0 0 0 0)' : 'inset(0 0 0 100%)', zIndex: k === i ? 2 : 1, transform: k === i ? 'scale(1)' : 'scale(1.08)' }}
            aria-hidden={k !== i}
          >
            <Img src={it.images[0]} alt={it.title} width={1800} sizes="100vw" wrapperClass="absolute inset-0" className={`transition-transform duration-[7000ms] ease-out ${k === i ? 'scale-110' : 'scale-100'}`} />
          </div>
        ))}
        <div className="absolute inset-0 z-[3] bg-gradient-to-t from-ink via-ink/30 to-transparent sm:bg-gradient-to-r sm:from-ink/90 sm:via-ink/40" />
        <div className="absolute inset-x-0 bottom-0 z-[4] p-6 sm:inset-y-0 sm:right-auto sm:flex sm:w-[min(560px,60%)] sm:flex-col sm:justify-end sm:p-12">
          <div key={p.id} className="animate-fadeUp">
            <p className="eyebrow eyebrow-light">{cat?.name} · {loc?.name}</p>
            <h3 className="h-display mt-4 text-[30px] text-white sm:text-[44px]">{p.title}</h3>
            <p className="mt-3 font-display text-[22px] text-gold-soft sm:text-[26px]">{priceLabel(p)}</p>
            <div className="mt-5 flex flex-wrap gap-5 text-[13.5px] text-pearl/80">
              {p.bedrooms > 0 && <span className="flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-gold" />{bedsLabel(p.bedrooms)}</span>}
              <span className="flex items-center gap-1.5"><Bath className="h-4 w-4 text-gold" />{p.bathrooms} Baths</span>
              <span className="flex items-center gap-1.5"><Maximize2 className="h-4 w-4 text-gold" />{num(p.area)} sq ft</span>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink to={`/properties/${p.id}`}>View residence <ArrowRight className="h-4 w-4" /></ButtonLink>
              <ButtonLink to="/featured" variant="outlineLight">Full collection</ButtonLink>
            </div>
          </div>
        </div>
        <div className="absolute right-5 top-5 z-[4] flex gap-2 sm:right-8 sm:top-8">
          <button onClick={() => go(-1)} className="grid h-12 w-12 place-items-center rounded-full border border-white/25 bg-ink/30 text-white backdrop-blur transition hover:border-gold hover:text-gold" aria-label="Previous property"><ArrowLeft className="h-5 w-5" /></button>
          <button onClick={() => go(1)} className="grid h-12 w-12 place-items-center rounded-full border border-white/25 bg-ink/30 text-white backdrop-blur transition hover:border-gold hover:text-gold" aria-label="Next property"><ArrowRight className="h-5 w-5" /></button>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-6">
        {items.map((it, k) => (
          <button key={it.id} onClick={() => setI(k)} className="group text-left" aria-label={`Show ${it.title}`} aria-current={k === i}>
            <div className="h-[2px] overflow-hidden bg-ink/10">
              <div key={k === i ? `on-${i}-${paused}` : 'off'} className={`h-full origin-left bg-gold ${k < i || (k === i && paused) ? 'scale-x-100' : 'scale-x-0'}`} style={k === i && !paused ? { animation: 'showcaseBar 6.5s linear both' } : undefined} />
            </div>
            <p className={`mt-2 line-clamp-1 text-[12.5px] font-semibold transition ${k === i ? 'text-ink' : 'text-ink/45 group-hover:text-ink/75'}`}>{it.title}</p>
          </button>
        ))}
      </div>
      <style>{'@keyframes showcaseBar{from{transform:scaleX(0)}to{transform:scaleX(1)}}'}</style>
    </div>
  );
}

const SERVICES = [
  { icon: KeyRound, title: 'Property sales', text: 'Acquisition advice, private viewings, negotiation and transfer support for homes and investments.' },
  { icon: Building2, title: 'Leasing & tenancy', text: 'Tenant matching, tenancy contracts, Ejari registration and smooth move-ins.' },
  { icon: LineChart, title: 'Investment advisory', text: 'Yield analysis, off-plan due diligence and portfolio strategy across Dubai.' },
  { icon: Gem, title: 'Luxury & off-market', text: 'Discreet access to signature penthouses, waterfront villas and private sales.' },
  { icon: Handshake, title: 'Seller marketing', text: 'Valuation, professional photography, premium portal exposure and buyer qualification.' },
  { icon: ShieldCheck, title: 'Property management', text: 'Rent collection, maintenance coordination and owner reporting.' },
];
const WHY = [
  { icon: Award, title: 'Market expertise', text: 'Advisors focused on Dubai\'s prime communities and how each one performs.' },
  { icon: ShieldCheck, title: 'Transparent process', text: 'Clear pricing, honest advice and every document explained.' },
  { icon: Sparkles, title: 'Curated portfolio', text: 'Listings selected for quality, location and long-term value.' },
  { icon: MessageCircle, title: 'Always reachable', text: 'Fast responses by phone, email and WhatsApp throughout your journey.' },
];

export default function Home() {
  useDocumentTitle('');
  const { properties, locations, categories, content, company, settings } = useDB();
  const root = useRef<HTMLDivElement>(null);
  const pub = useMemo(() => properties.filter(isPublic), [properties]);
  const featured = useMemo(() => pub.filter((p) => p.featured).slice(0, 6), [pub]);
  const [gridTab, setGridTab] = useState<'all' | 'sale' | 'rent'>('all');
  const latest = useMemo(() => pub.filter((p) => gridTab === 'all' || p.listingType === gridTab).slice(0, 6), [pub, gridTab]);
  useReveal(root, [content, featured.length]);
  const locMap = Object.fromEntries(locations.map((l) => [l.id, l]));
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c]));

  const collections = [
    { title: 'Sky Penthouses', text: 'Full-floor and duplex residences above the city.', img: IMG.penthouseNightView, to: '/properties?category=cat-penthouse', count: pub.filter((p) => p.categoryId === 'cat-penthouse').length, icon: Building },
    { title: 'Waterfront Villas', text: 'Beachfront and golf-course homes with private pools.', img: IMG.villaAerialLagoon, to: '/properties?category=cat-villa', count: pub.filter((p) => p.categoryId === 'cat-villa').length, icon: Waves },
    { title: 'Investment Apartments', text: 'High-demand addresses with strong rental appeal.', img: IMG.marinaReflections, to: '/properties?category=cat-apartment', count: pub.filter((p) => p.categoryId === 'cat-apartment').length, icon: LineChart },
    { title: 'Commercial Spaces', text: 'Grade A offices and retail in prime districts.', img: IMG.officeGlass, to: '/properties?segment=commercial', count: pub.filter((p) => catMap[p.categoryId]?.segment === 'commercial').length, icon: Building2 },
  ];

  return (
    <div ref={root}>
      {/* ---------- HERO: scroll-driven cinematic film ---------- */}
      <CinematicHero>
        <div className="max-w-[820px]">
          <p className="eyebrow eyebrow-light animate-fadeUp">{content.heroEyebrow}</p>
          <SplitText as="h1" text={content.heroTitle} className="h-display mt-5 text-[46px] text-white [text-shadow:0_2px_40px_rgba(0,0,0,.35)] sm:text-[64px] lg:text-[80px]" delay={0.2} />
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed tracking-wide text-pearl/85 sm:text-[19px]" data-reveal="up" data-delay="0.6">{content.heroSubtitle}</p>
          <div className="mt-9 flex flex-wrap gap-3" data-reveal="up" data-delay="0.8">
            <ButtonLink to="/properties" size="lg">Explore Properties <ArrowRight className="h-4 w-4" /></ButtonLink>
            <ButtonLink to="/contact" size="lg" variant="outlineLight">Contact Us</ButtonLink>
          </div>
          <p className="mt-10 hidden items-center gap-3 text-[12px] font-semibold uppercase tracking-[.25em] text-pearl/60 md:inline-flex" data-reveal="fade" data-delay="1.1">
            <span className="grid h-10 w-6 place-items-start justify-center rounded-full border border-white/30 pt-2"><span className="h-2 w-[2px] animate-bounce rounded bg-gold" /></span>
            Scroll to tour the residence
          </p>
        </div>
      </CinematicHero>

      {/* ---------- SEARCH ---------- */}
      <section className="relative z-10 bg-ink pb-4 pt-10">
        <div className="container-site"><div className="mx-auto max-w-[1040px]" data-reveal="up"><HeroSearch /></div></div>
      </section>

      {/* ---------- STATS ---------- */}
      <section id="stats" className="relative bg-ink pb-16 text-white">
        <div className="container-site">
          <div className="gold-rule mb-12" data-line />
          <div className="grid grid-cols-2 gap-y-10 md:grid-cols-4">
            {content.stats.map((s, k) => (
              <div key={s.id} className="text-center md:border-l md:border-white/10 md:first:border-0" data-reveal="up" data-delay={String(k * 0.12)}>
                <p className="font-display text-[44px] leading-none sm:text-[56px]"><span className="gold-text" data-count={s.value}>{s.value}</span><span className="gold-text">{s.suffix}</span></p>
                <p className="mt-3 text-[12.5px] font-semibold uppercase tracking-[.22em] text-pearl/55">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- SIGNATURE SHOWCASE ---------- */}
      {featured.length > 0 && (
        <section className="bg-pearl py-24">
          <div className="container-site">
            <SectionHeading eyebrow="The signature collection" title="Residences worth crossing the world for" text="A rotating selection of our most exceptional listings — from Burj-view penthouses to beachfront villas on the Palm." action={<ButtonLink to="/featured" variant="outline">View all featured <ArrowRight className="h-4 w-4" /></ButtonLink>} />
            <div data-reveal="scale"><Showcase items={featured} /></div>
          </div>
        </section>
      )}

      {/* ---------- LATEST LISTINGS ---------- */}
      <section className="bg-white py-24">
        <div className="container-site">
          <SectionHeading
            eyebrow="Featured properties"
            title="Latest homes and investments"
            action={
              <div className="flex gap-1 rounded-full bg-pearl p-1" role="tablist" aria-label="Listing type">
                {([['all', 'All'], ['sale', 'Buy'], ['rent', 'Rent']] as const).map(([k, l]) => (
                  <button key={k} role="tab" aria-selected={gridTab === k} onClick={() => setGridTab(k)} className={`h-10 rounded-full px-5 text-[13px] font-bold transition ${gridTab === k ? 'bg-ink text-gold' : 'text-ink/60 hover:text-ink'}`}>{l}</button>
                ))}
              </div>
            }
          />
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((p, k) => <PropertyCard key={p.id + gridTab} p={p} index={k} location={locMap[p.locationId]} category={catMap[p.categoryId]} />)}
          </div>
          <div className="mt-12 text-center">
            <ButtonLink to={gridTab === 'rent' ? '/rent' : gridTab === 'sale' ? '/buy' : '/properties'} variant="dark" size="lg">Browse all properties <ArrowRight className="h-4 w-4" /></ButtonLink>
          </div>
        </div>
      </section>

      {/* ---------- COLLECTIONS ---------- */}
      <section className="bg-ink py-24 text-white">
        <div className="container-site">
          <SectionHeading dark eyebrow="Exclusive Dubai collections" title="Curated around the way you want to live" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {collections.map((c, k) => (
              <Link key={c.title} to={c.to} className="group relative block aspect-[3/4] overflow-hidden rounded-2xl" data-reveal="up" data-delay={String(k * 0.1)}>
                <Img src={c.img} alt={c.title} width={800} sizes="(max-width:640px) 100vw, 25vw" wrapperClass="absolute inset-0" className="group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
                <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10 transition group-hover:ring-gold/60" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <c.icon className="h-7 w-7 text-gold" strokeWidth={1.3} />
                  <h3 className="mt-4 font-display text-[24px]">{c.title}</h3>
                  <p className="mt-2 text-[14px] text-pearl/65">{c.text}</p>
                  <p className="mt-4 flex items-center gap-2 text-[13px] font-semibold text-gold">{c.count} {c.count === 1 ? 'listing' : 'listings'} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- INTRO WITH 3D EMBLEM ---------- */}
      <section className="relative overflow-hidden bg-pearl py-24">
        <div className="container-site grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
          <div className="relative order-2 lg:order-1" data-reveal="left">
            <div className="relative aspect-square overflow-hidden rounded-[28px] shadow-lux">
              <div className="absolute inset-[-8%_0]" data-parallax="0.18"><Img src={IMG.penthouseOcean} alt="Living room with large windows and ocean view" width={1200} sizes="(max-width:1024px) 100vw, 45vw" wrapperClass="h-full w-full" /></div>
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-pearl">
                <p className="text-[12px] font-semibold uppercase tracking-[.22em] text-gold">Est. in Dubai</p>
                <p className="mt-1 font-display text-xl">Built on trust. Driven by excellence.</p>
              </div>
            </div>
            <div className="absolute -bottom-6 -right-4 hidden w-56 overflow-hidden rounded-2xl border-4 border-pearl shadow-lux sm:block" data-reveal="up" data-delay="0.3">
              <Img src={IMG.burjAlArab} alt="Burj Al Arab on the Jumeirah coast" width={600} sizes="224px" wrapperClass="aspect-[4/3]" />
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <p className="eyebrow" data-reveal="fade">About {company.name}</p>
            <SplitText text={content.introTitle} className="h-display mt-4 text-[34px] text-ink sm:text-[46px]" />
            <p className="mt-6 text-[16.5px] leading-[1.85] text-ink/70" data-reveal="up">{content.introText}</p>
            <div className="mt-8 grid grid-cols-2 gap-4" data-reveal="up">
              {['Buyer & investor advisory', 'Leasing & tenancy', 'Seller marketing', 'Off-plan guidance'].map((t) => (
                <p key={t} className="flex items-center gap-3 text-[14.5px] font-semibold text-ink"><span className="h-px w-6 bg-gold" />{t}</p>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap gap-3" data-reveal="up">
              <ButtonLink to="/about" variant="dark">Our story <ArrowRight className="h-4 w-4" /></ButtonLink>
              <ButtonLink to="/agents" variant="outline">Meet the team</ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- WHY CHOOSE US (parallax) ---------- */}
      <section className="relative overflow-hidden bg-ink py-28 text-white">
        <div className="absolute inset-0">
          <div className="absolute inset-[-15%_0]" data-parallax="0.3">
            <img src={sized(IMG.towerCurve, 1800)} alt="" loading="lazy" className="h-full w-full object-cover opacity-25" onError={(e) => (e.currentTarget.style.display = 'none')} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/70 to-ink" />
        </div>
        <div className="container-site relative">
          <SectionHeading dark align="center" eyebrow="Why choose us" title="A calmer, clearer way to move in Dubai" text="Buying, selling or leasing in a fast market needs advisors who listen, explain and stay with you to the keys." />
          <div className="grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w, k) => (
              <div key={w.title} className="group bg-ink/80 p-8 backdrop-blur transition hover:bg-ink-3" data-reveal="up" data-delay={String(k * 0.1)}>
                <div className="grid h-14 w-14 place-items-center rounded-full border border-gold/40 text-gold transition group-hover:bg-gold group-hover:text-ink"><w.icon className="h-6 w-6" strokeWidth={1.4} /></div>
                <h3 className="mt-6 font-display text-[22px]">{w.title}</h3>
                <p className="mt-3 text-[14.5px] leading-relaxed text-pearl/60">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- SERVICES ---------- */}
      <section className="bg-white py-24">
        <div className="container-site">
          <SectionHeading eyebrow="Our services" title="Everything property, under one roof" action={<ButtonLink to="/services" variant="outline">All services <ArrowRight className="h-4 w-4" /></ButtonLink>} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s, k) => (
              <div key={s.title} className="group relative overflow-hidden rounded-2xl border border-ink/[.07] bg-pearl/50 p-8 transition duration-500 hover:-translate-y-1 hover:border-gold/40 hover:bg-white hover:shadow-card" data-reveal="up" data-delay={String((k % 3) * 0.1)}>
                <span className="absolute right-6 top-6 font-display text-[44px] leading-none text-ink/[.06] transition group-hover:text-gold/20">{String(k + 1).padStart(2, '0')}</span>
                <s.icon className="h-8 w-8 text-gold-deep" strokeWidth={1.3} />
                <h3 className="mt-6 font-display text-[22px] text-ink">{s.title}</h3>
                <p className="mt-3 text-[14.5px] leading-relaxed text-ink/65">{s.text}</p>
                <div className="mt-6 h-px w-10 bg-gold transition-all duration-500 group-hover:w-24" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- LOCATIONS ---------- */}
      <section className="bg-pearl py-24">
        <div className="container-site">
          <SectionHeading eyebrow="Featured locations" title="Dubai's most sought-after addresses" />
          <div className="grid auto-rows-[220px] gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {locations.slice(0, 6).map((l, k) => {
              const count = pub.filter((p) => p.locationId === l.id).length;
              const big = k === 0 || k === 3;
              return (
                <Link key={l.id} to={`/properties?location=${l.id}`} className={`group relative overflow-hidden rounded-2xl ${big ? 'sm:row-span-2 lg:col-span-2' : ''}`} data-reveal="up" data-delay={String((k % 4) * 0.08)}>
                  <Img src={l.image} alt={l.name} width={big ? 1200 : 700} sizes="(max-width:640px) 100vw, 50vw" wrapperClass="absolute inset-0" className="group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white">
                    <div>
                      <p className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[.2em] text-gold"><MapPin className="h-3.5 w-3.5" />{count} {count === 1 ? 'property' : 'properties'}</p>
                      <h3 className="mt-2 font-display text-[24px] leading-tight sm:text-[28px]">{l.name}</h3>
                      {big && <p className="mt-2 hidden max-w-sm text-[14px] text-pearl/70 sm:block">{l.description}</p>}
                    </div>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/30 transition group-hover:border-gold group-hover:bg-gold group-hover:text-ink"><ArrowRight className="h-4 w-4" /></span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- TESTIMONIALS ---------- */}
      {content.testimonials.length > 0 && (
        <section className="bg-white py-24">
          <div className="container-site">
            <SectionHeading align="center" eyebrow="Client testimonials" title="What our clients value most" />
            <div className="grid gap-6 md:grid-cols-3">
              {content.testimonials.map((t, k) => (
                <figure key={t.id} className="relative flex flex-col rounded-2xl bg-pearl p-8" data-reveal="up" data-delay={String(k * 0.12)}>
                  <Quote className="h-9 w-9 text-gold" strokeWidth={1.2} />
                  <blockquote className="mt-5 flex-1 font-display text-[20px] leading-relaxed text-ink">“{t.quote}”</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-ink/10 pt-5">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-ink font-display text-gold">{t.name[0]}</span>
                    <span><span className="block text-[14.5px] font-semibold text-ink">{t.name}</span><span className="text-[13px] text-mute">{t.role}</span></span>
                  </figcaption>
                </figure>
              ))}
            </div>
            {settings.showDemoNotice && <p className="mt-6 text-center text-[12.5px] text-mute">Sample testimonials for demonstration — replace with genuine client reviews in the admin dashboard.</p>}
          </div>
        </section>
      )}

      {/* ---------- CTA ---------- */}
      <section className="relative overflow-hidden bg-ink py-24 text-white">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-gold/15 blur-3xl" />
        <div className="container-site relative grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="eyebrow eyebrow-light" data-reveal="fade">Private consultation</p>
            <SplitText text={content.ctaTitle} className="h-display mt-4 text-[36px] sm:text-[52px]" />
            <p className="mt-5 max-w-xl text-[16.5px] text-pearl/70" data-reveal="up">{content.ctaText}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col" data-reveal="right">
            <a href={waLink(company.whatsapp, `Hello ${company.name}, I would like a private consultation.`)} target="_blank" rel="noreferrer" className={btnClass('gold', 'lg', 'w-full')}><MessageCircle className="h-5 w-5" /> Chat on WhatsApp</a>
            <a href={telLink(company.phone)} className={btnClass('outlineLight', 'lg', 'w-full')}><Phone className="h-5 w-5" /> Call {company.phone}</a>
            <ButtonLink to="/contact" variant="outlineLight" size="lg" className="w-full">Send a message <ChevronDown className="-rotate-90 h-4 w-4" /></ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
