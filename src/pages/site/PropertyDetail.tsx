import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Bath, BedDouble, Building2, CalendarDays, Car, Check, ChevronLeft, ChevronRight, Expand, Hash, Home,
  Link2, Mail, MapPin, Maximize2, MessageCircle, Phone, Sofa, X,
} from 'lucide-react';
import { useDB, isPublic } from '@/lib/store';
import { bedsLabel, formatDate, initials, num, priceLabel, STATUS_LABEL, telLink, waLink } from '@/lib/format';
import { useReveal } from '@/lib/motion';
import { altFor } from '@/lib/images';
import { useDocumentTitle } from '@/lib/hooks';
import { Img } from '@/components/ui/Img';
import { ButtonLink, btnClass } from '@/components/ui/Button';
import { EmptyState, useFeedback } from '@/components/ui/Feedback';
import { InquiryForm } from '@/components/site/InquiryForm';
import { PropertyCard } from '@/components/site/PropertyCard';
import { SectionHeading } from '@/components/site/Section';

function Gallery({ images, title }: { images: string[]; title: string }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const n = images.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);
  const thumbs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    thumbs.current?.children[i]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [i]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', k);
      document.body.style.overflow = '';
    };
  });
  if (!n) return <div className="aspect-[16/9] rounded-3xl bg-ink-3" />;
  return (
    <div data-gallery>
      <div className="group relative aspect-[4/3] overflow-hidden rounded-3xl bg-ink-3 sm:aspect-[16/9]">
        {images.map((src, k) => (
          <div key={src + k} className="absolute inset-0 transition-[opacity,transform] duration-[900ms] ease-out" style={{ opacity: k === i ? 1 : 0, transform: k === i ? 'scale(1)' : 'scale(1.04)' }} aria-hidden={k !== i}>
            <Img src={src} alt={`${altFor(src) ?? title} — ${title}`} width={1600} sizes="(max-width:1024px) 100vw, 66vw" wrapperClass="absolute inset-0" priority={k === 0} />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" />
        {n > 1 && (
          <>
            <button onClick={() => go(-1)} className="absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow transition hover:bg-gold" aria-label="Previous photo"><ChevronLeft className="h-5 w-5" /></button>
            <button onClick={() => go(1)} className="absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow transition hover:bg-gold" aria-label="Next photo"><ChevronRight className="h-5 w-5" /></button>
          </>
        )}
        <div className="absolute bottom-4 left-4 rounded-full bg-ink/70 px-3 py-1.5 text-[12.5px] font-semibold text-white backdrop-blur">{i + 1} / {n}</div>
        <button onClick={() => setOpen(true)} className="absolute bottom-4 right-4 flex h-10 items-center gap-2 rounded-full bg-ink/70 px-4 text-[12.5px] font-semibold text-white backdrop-blur transition hover:bg-gold hover:text-ink" aria-label="Open full-screen gallery"><Expand className="h-4 w-4" /> Full screen</button>
      </div>
      {n > 1 && (
        <div ref={thumbs} className="scrollbar-none mt-3 flex snap-x gap-3 overflow-x-auto pb-1">
          {images.map((src, k) => (
            <button key={src + k} onClick={() => setI(k)} className={`relative h-20 w-28 shrink-0 snap-start overflow-hidden rounded-xl transition sm:h-24 sm:w-36 ${k === i ? 'ring-2 ring-gold ring-offset-2 ring-offset-pearl' : 'opacity-60 hover:opacity-100'}`} aria-label={`Show photo ${k + 1}`}>
              <Img src={src} alt="" width={300} sizes="144px" wrapperClass="absolute inset-0" />
            </button>
          ))}
        </div>
      )}
      {open && (
        <div className="fixed inset-0 z-[95] flex animate-fadeIn flex-col bg-ink/95 backdrop-blur" role="dialog" aria-modal="true" aria-label="Photo gallery">
          <div className="flex items-center justify-between p-4 text-white">
            <p className="text-sm text-pearl/70">{title} · {i + 1} / {n}</p>
            <button onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full border border-white/20 hover:border-gold hover:text-gold" aria-label="Close gallery"><X className="h-5 w-5" /></button>
          </div>
          <div className="relative flex-1">
            <Img key={i} src={images[i]} alt={`${title} — photo ${i + 1}`} width={2000} wrapperClass="absolute inset-4 sm:inset-10 !bg-transparent" className="!object-contain animate-fadeIn" />
            <button onClick={() => go(-1)} className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-gold hover:text-ink" aria-label="Previous photo"><ChevronLeft /></button>
            <button onClick={() => go(1)} className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-gold hover:text-ink" aria-label="Next photo"><ChevronRight /></button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PropertyDetail() {
  const { id } = useParams();
  const { properties, locations, categories, agents, company, settings } = useDB();
  const { toast } = useFeedback();
  const p = properties.find((x) => x.id === id && isPublic(x));
  useDocumentTitle(p?.title ?? 'Property not found');
  const root = useRef<HTMLDivElement>(null);
  useReveal(root, [id]);

  const similar = useMemo(() => {
    if (!p) return [];
    return properties
      .filter((x) => isPublic(x) && x.id !== p.id)
      .map((x) => ({ x, s: (x.locationId === p.locationId ? 2 : 0) + (x.categoryId === p.categoryId ? 2 : 0) + (x.listingType === p.listingType ? 1 : 0) }))
      .sort((a, b) => b.s - a.s)
      .slice(0, 3)
      .map((r) => r.x);
  }, [properties, p]);

  if (!p)
    return (
      <div className="container-site pb-24 pt-[180px]">
        <EmptyState icon={<Home className="h-6 w-6" />} title="This property is no longer available" text="It may have been sold, leased or removed. Explore our current listings instead." action={<ButtonLink to="/properties">Browse properties</ButtonLink>} />
      </div>
    );

  const loc = locations.find((l) => l.id === p.locationId);
  const cat = categories.find((c) => c.id === p.categoryId);
  const agent = agents.find((a) => a.id === p.agentId && a.active) ?? agents.find((a) => a.active);
  const waNumber = agent?.whatsapp || company.whatsapp;
  const waText = `Hello, I am interested in "${p.title}" (Ref ${p.reference}, ${priceLabel(p)}). ${window.location.href}`;
  const specs = [
    { icon: BedDouble, label: 'Bedrooms', value: bedsLabel(p.bedrooms) },
    { icon: Bath, label: 'Bathrooms', value: String(p.bathrooms) },
    { icon: Maximize2, label: 'Built-up area', value: `${num(p.area)} sq ft` },
    { icon: Building2, label: 'Property type', value: cat?.name ?? '—' },
    { icon: Car, label: 'Parking', value: p.parking ? `${p.parking} space${p.parking > 1 ? 's' : ''}` : 'None' },
    { icon: Sofa, label: 'Furnishing', value: p.furnishing.replace('_', '-').replace(/^./, (c) => c.toUpperCase()) },
    { icon: CalendarDays, label: 'Completion', value: p.completion === 'ready' ? 'Ready' : 'Off-plan' },
    { icon: Hash, label: 'Reference', value: p.reference },
  ];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast('success', 'Link copied', 'Share this property with anyone.');
    } catch {
      toast('info', 'Copy the link from your address bar');
    }
  };

  return (
    <div ref={root} className="bg-pearl pb-24 pt-[140px] sm:pt-[150px]">
      <div className="container-site">
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-[13px] text-mute" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-ink">Home</Link><span>/</span>
          <Link to={p.listingType === 'sale' ? '/buy' : '/rent'} className="hover:text-ink">{p.listingType === 'sale' ? 'Buy' : 'Rent'}</Link><span>/</span>
          <span className="line-clamp-1 text-ink">{p.title}</span>
        </nav>
        {settings.showDemoNotice && <p className="-mt-3 mb-5 text-[12.5px] text-mute" data-demo-note>Demonstration listing · photography via Unsplash (Unsplash License) — not a verified Orakzai Star Properties listing.</p>}
        <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <span className={`rounded-full px-3 py-1 text-[11.5px] font-bold uppercase tracking-[.14em] ${p.listingType === 'sale' ? 'btn-gold text-ink' : 'bg-ink text-white'}`}>{p.listingType === 'sale' ? 'For sale' : 'For rent'}</span>
              {p.status !== 'available' && <span className="rounded-full bg-white px-3 py-1 text-[11.5px] font-semibold">{STATUS_LABEL[p.status]}</span>}
              {p.featured && <span className="rounded-full bg-white px-3 py-1 text-[11.5px] font-semibold text-gold-deep">Featured</span>}
            </div>
            <h1 className="h-display mt-4 text-[34px] text-ink sm:text-[48px]" data-property-title>{p.title}</h1>
            <p className="mt-3 flex items-center gap-2 text-[15px] text-ink/65"><MapPin className="h-4 w-4 text-gold-deep" />{loc?.name}, Dubai</p>
          </div>
          <div className="lg:text-right">
            <p className="text-[12px] font-semibold uppercase tracking-[.2em] text-mute">{p.listingType === 'sale' ? 'Asking price' : 'Annual rent'}</p>
            <p className="font-display text-[34px] text-ink sm:text-[40px]" data-property-price>{priceLabel(p)}</p>
            <button onClick={copy} className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-gold-deep hover:underline"><Link2 className="h-4 w-4" /> Copy link</button>
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="min-w-0">
            <Gallery images={p.images} title={p.title} />

            <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-ink/[.07] sm:grid-cols-4" data-reveal="up">
              {specs.map((s) => (
                <div key={s.label} className="bg-white p-5">
                  <s.icon className="h-5 w-5 text-gold-deep" strokeWidth={1.5} />
                  <p className="mt-3 text-[12px] font-semibold uppercase tracking-[.14em] text-mute">{s.label}</p>
                  <p className="mt-1 text-[15.5px] font-semibold text-ink">{s.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-12" data-reveal="up">
              <h2 className="font-display text-[28px] text-ink">About this property</h2>
              <div className="gold-rule mt-4 max-w-[120px]" data-line />
              <p className="mt-6 whitespace-pre-line text-[16.5px] leading-[1.85] text-ink/75">{p.description}</p>
              <p className="mt-4 text-[13px] text-mute">Listed {formatDate(p.createdAt)} · Updated {formatDate(p.updatedAt)}</p>
            </div>

            {p.features.length > 0 && (
              <div className="mt-12" data-reveal="up">
                <h2 className="font-display text-[28px] text-ink">Key features</h2>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {p.features.map((f) => (
                    <div key={f} className="flex items-center gap-3 rounded-xl bg-white p-4 text-[15px] font-medium text-ink"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold/15 text-gold-deep"><Check className="h-4 w-4" /></span>{f}</div>
                  ))}
                </div>
              </div>
            )}

            {p.amenities.length > 0 && (
              <div className="mt-12" data-reveal="up">
                <h2 className="font-display text-[28px] text-ink">Amenities</h2>
                <div className="mt-6 flex flex-wrap gap-2">
                  {p.amenities.map((a) => <span key={a} className="rounded-full border border-ink/10 bg-white px-4 py-2 text-[14px] text-ink/80">{a}</span>)}
                </div>
              </div>
            )}

            {loc && (
              <div className="mt-12 overflow-hidden rounded-2xl bg-ink text-white sm:flex" data-reveal="up">
                <Img src={loc.image} alt={loc.name} width={700} sizes="(max-width:640px) 100vw, 40vw" wrapperClass="aspect-[16/10] sm:aspect-auto sm:w-2/5" />
                <div className="p-7 sm:w-3/5">
                  <p className="eyebrow eyebrow-light">The neighbourhood</p>
                  <h3 className="mt-3 font-display text-2xl">{loc.name}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-pearl/70">{loc.description}</p>
                  <Link to={`/properties?location=${loc.id}`} className="mt-5 inline-flex items-center gap-2 text-[14px] font-semibold text-gold hover:underline">More in {loc.name} <ArrowRight className="h-4 w-4" /></Link>
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            {agent && (
              <div className="card-lux p-6" data-agent-card>
                <p className="text-[12px] font-semibold uppercase tracking-[.2em] text-mute">Listing advisor</p>
                <div className="mt-4 flex items-center gap-4">
                  {agent.photo ? <img src={agent.photo} alt={agent.name} className="h-16 w-16 rounded-full object-cover" /> : <span className="grid h-16 w-16 place-items-center rounded-full bg-ink font-display text-xl text-gold">{initials(agent.name)}</span>}
                  <div>
                    <p className="font-display text-xl text-ink">{agent.name}</p>
                    <p className="text-[13.5px] text-mute">{agent.title}</p>
                  </div>
                </div>
                <div className="mt-5 grid gap-2">
                  <a href={waLink(waNumber, waText)} target="_blank" rel="noreferrer" className={btnClass('gold', 'md', 'w-full')} data-whatsapp-inquiry><MessageCircle className="h-4 w-4" /> WhatsApp inquiry</a>
                  <div className="grid grid-cols-2 gap-2">
                    <a href={telLink(agent.phone)} className={btnClass('outline', 'md', 'w-full')}><Phone className="h-4 w-4" /> Call</a>
                    <a href={`mailto:${agent.email}?subject=${encodeURIComponent(`Inquiry: ${p.title} (${p.reference})`)}`} className={btnClass('outline', 'md', 'w-full')}><Mail className="h-4 w-4" /> Email</a>
                  </div>
                  <p className="mt-1 text-center text-[12.5px] text-mute">{agent.phone} · {agent.email}</p>
                </div>
              </div>
            )}
            <div className="card-lux p-6" id="viewing">
              <h2 className="font-display text-2xl text-ink">Request a viewing</h2>
              <p className="mb-5 mt-1 text-[14px] text-mute">Choose a date and we will confirm a time with you.</p>
              <InquiryForm type="viewing" propertyId={p.id} source="Viewing request" withDate submitLabel="Request viewing" defaultMessage={`I would like to view ${p.title} (${p.reference}).`} idPrefix="view" />
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="mt-24">
            <SectionHeading eyebrow="You may also like" title="Similar properties" action={<ButtonLink to="/properties" variant="outline"><ArrowLeft className="h-4 w-4" /> All properties</ButtonLink>} />
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((s, k) => <PropertyCard key={s.id} p={s} index={k} location={locations.find((l) => l.id === s.locationId)} category={categories.find((c) => c.id === s.categoryId)} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
