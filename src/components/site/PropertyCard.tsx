import { useRef, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bath, BedDouble, MapPin, Maximize2, Star } from 'lucide-react';
import { Img } from '@/components/ui/Img';
import type { Category, Location, Property } from '@/lib/types';
import { bedsLabel, num, priceLabel, STATUS_LABEL } from '@/lib/format';

type Props = { p: Property; location?: Location; category?: Category; index?: number; tilt?: boolean };

/** Listing card with 3D tilt + light glare on desktop pointers. */
export function PropertyCard({ p, location, category, index = 0, tilt = true }: Props) {
  const ref = useRef<HTMLElement>(null);
  const fine = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const move = (e: PointerEvent) => {
    if (!tilt || !fine || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    ref.current.style.transform = `perspective(1100px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 9}deg) translateY(-4px)`;
    ref.current.style.setProperty('--gx', `${x * 100}%`);
    ref.current.style.setProperty('--gy', `${y * 100}%`);
  };
  const leave = () => ref.current && (ref.current.style.transform = '');
  const sale = p.listingType === 'sale';
  return (
    <article
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className="tilt group relative flex h-full animate-fadeUp flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-ink/[.04]"
      style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}
      data-property-card={p.id}
    >
      <Link to={`/properties/${p.id}`} className="relative block aspect-[4/3] overflow-hidden" aria-label={`View ${p.title}`} tabIndex={-1}>
        <Img src={p.images[0]} alt={p.title} width={800} sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" wrapperClass="absolute inset-0" className="group-hover:scale-[1.06]" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/0 to-ink/10" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className={`rounded-full px-3 py-1 text-[11.5px] font-bold uppercase tracking-[.14em] ${sale ? 'btn-gold text-ink' : 'bg-white text-ink'}`}>{sale ? 'For sale' : 'For rent'}</span>
          {p.featured && <span className="flex items-center gap-1 rounded-full bg-ink/80 px-3 py-1 text-[11.5px] font-semibold text-gold backdrop-blur"><Star className="h-3 w-3 fill-gold" /> Featured</span>}
          {p.status !== 'available' && <span className="rounded-full bg-white/90 px-3 py-1 text-[11.5px] font-semibold text-ink">{STATUS_LABEL[p.status]}</span>}
        </div>
        <p className="absolute bottom-4 left-4 right-4 font-display text-[24px] leading-none text-white drop-shadow">{priceLabel(p)}</p>
      </Link>
      <div className="flex flex-1 flex-col p-5" style={{ transform: 'translateZ(30px)' }}>
        <p className="text-[11.5px] font-bold uppercase tracking-[.18em] text-gold-deep">{category?.name ?? 'Property'}</p>
        <h3 className="mt-1.5 line-clamp-2 font-display text-[20px] leading-snug text-ink">
          <Link to={`/properties/${p.id}`} className="after:absolute after:inset-0 after:content-['']">{p.title}</Link>
        </h3>
        <p className="mt-2 flex items-center gap-1.5 text-[13.5px] text-mute"><MapPin className="h-3.5 w-3.5 text-gold-deep" />{location?.name ?? '—'}</p>
        <div className="mt-auto flex items-center gap-4 border-t border-ink/[.07] pt-4 text-[13px] font-medium text-ink/75">
          {p.bedrooms > 0 || category?.segment === 'residential' ? <span className="flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-gold-deep" />{bedsLabel(p.bedrooms)}</span> : null}
          <span className="flex items-center gap-1.5"><Bath className="h-4 w-4 text-gold-deep" />{p.bathrooms} Bath</span>
          <span className="flex items-center gap-1.5"><Maximize2 className="h-4 w-4 text-gold-deep" />{num(p.area)} sq ft</span>
          <ArrowUpRight className="ml-auto h-5 w-5 text-ink/30 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-deep" aria-hidden />
        </div>
      </div>
      <div className="tilt-glare" />
    </article>
  );
}
