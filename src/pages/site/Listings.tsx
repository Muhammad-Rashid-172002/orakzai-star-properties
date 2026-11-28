import { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { useDB, isPublic } from '@/lib/store';
import { useReveal, scrollToEl } from '@/lib/motion';
import { useDocumentTitle, useMedia } from '@/lib/hooks';
import { IMG } from '@/lib/images';
import { PageHero } from '@/components/site/Section';
import { PropertyCard } from '@/components/site/PropertyCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';
import { Field, Input, Select } from '@/components/ui/Form';

type Mode = 'all' | 'buy' | 'rent' | 'featured';
const META: Record<Mode, { eyebrow: string; title: string; text: string; img: string }> = {
  all: { eyebrow: 'All properties', title: 'Find your place in Dubai', text: 'Apartments, villas, penthouses and commercial spaces across the city\'s most desirable communities.', img: IMG.dubaiNightAerial },
  buy: { eyebrow: 'Properties for sale', title: 'Own an exceptional address', text: 'Ready and off-plan homes and investments for sale across Dubai.', img: IMG.palmIsland },
  rent: { eyebrow: 'Properties for rent', title: 'Lease with confidence', text: 'Annual residential and commercial leases, handled end-to-end by our leasing team.', img: IMG.marinaSunset },
  featured: { eyebrow: 'Featured collection', title: 'The signature collection', text: 'Our most remarkable residences, selected for location, design and rarity.', img: IMG.burjAlArabSea },
};
const FILTER_KEYS = ['q', 'location', 'category', 'segment', 'type', 'min', 'max', 'beds', 'baths', 'sort'];

export default function Listings({ mode }: { mode: Mode }) {
  const meta = META[mode];
  useDocumentTitle(meta.eyebrow);
  const { properties, locations, categories, settings } = useDB();
  const [sp, setSp] = useSearchParams();
  const [drawer, setDrawer] = useState(false);
  const desktop = useMedia('(min-width: 1024px)');
  const root = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  useReveal(root, [mode]);

  const get = (k: string) => sp.get(k) ?? '';
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v); else n.delete(k);
    n.delete('page');
    setSp(n, { replace: true });
  };
  const clear = () => setSp(new URLSearchParams(), { replace: true });
  const page = Math.max(1, parseInt(get('page') || '1', 10));

  const catMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);
  const locMap = useMemo(() => Object.fromEntries(locations.map((l) => [l.id, l])), [locations]);
  const fixedType = mode === 'buy' ? 'sale' : mode === 'rent' ? 'rent' : '';

  const results = useMemo(() => {
    const q = get('q').trim().toLowerCase();
    const type = fixedType || get('type');
    const min = parseFloat(get('min')) || 0;
    const max = parseFloat(get('max')) || Infinity;
    const beds = parseInt(get('beds')) || 0;
    const baths = parseInt(get('baths')) || 0;
    let r = properties.filter(isPublic).filter((p) =>
      (mode !== 'featured' || p.featured) &&
      (!type || p.listingType === type) &&
      (!get('location') || p.locationId === get('location')) &&
      (!get('category') || p.categoryId === get('category')) &&
      (!get('segment') || catMap[p.categoryId]?.segment === get('segment')) &&
      p.price >= min && p.price <= max &&
      p.bedrooms >= beds && p.bathrooms >= baths &&
      (!q || p.title.toLowerCase().includes(q) || p.reference.toLowerCase().includes(q) || (locMap[p.locationId]?.name.toLowerCase().includes(q) ?? false)),
    );
    const sort = get('sort') || 'newest';
    r = [...r].sort((a, b) =>
      sort === 'price_asc' ? a.price - b.price : sort === 'price_desc' ? b.price - a.price : sort === 'area_desc' ? b.area - a.area : b.createdAt.localeCompare(a.createdAt),
    );
    return r;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [properties, sp, mode, catMap, locMap, fixedType]);

  const per = settings.listingsPerPage || 9;
  const pages = Math.max(1, Math.ceil(results.length / per));
  const cur = Math.min(page, pages);
  const shown = results.slice((cur - 1) * per, cur * per);
  const goPage = (n: number) => {
    const s = new URLSearchParams(sp);
    s.set('page', String(n));
    setSp(s, { replace: true });
    scrollToEl(resultsRef.current);
  };
  const active = FILTER_KEYS.filter((k) => k !== 'sort' && get(k)).length;

  const filters = (
    <div className="space-y-5" data-filters>
      <Field label="Search by title" htmlFor="f-q">
        <Input id="f-q" value={get('q')} onChange={(e) => set('q', e.target.value)} placeholder="e.g. penthouse, Marina, OSP-1003" />
      </Field>
      {!fixedType && (
        <Field label="Buy or rent" htmlFor="f-type">
          <Select id="f-type" value={get('type')} onChange={(e) => set('type', e.target.value)}>
            <option value="">Buy & rent</option>
            <option value="sale">Buy</option>
            <option value="rent">Rent</option>
          </Select>
        </Field>
      )}
      <Field label="Location" htmlFor="f-loc">
        <Select id="f-loc" value={get('location')} onChange={(e) => set('location', e.target.value)}>
          <option value="">All locations</option>
          {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </Select>
      </Field>
      <Field label="Property type" htmlFor="f-cat">
        <Select id="f-cat" value={get('category')} onChange={(e) => { set('category', e.target.value); }}>
          <option value="">All types</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Min price (AED)" htmlFor="f-min">
          <Input id="f-min" inputMode="numeric" value={get('min')} onChange={(e) => set('min', e.target.value.replace(/\D/g, ''))} placeholder="0" />
        </Field>
        <Field label="Max price (AED)" htmlFor="f-max">
          <Input id="f-max" inputMode="numeric" value={get('max')} onChange={(e) => set('max', e.target.value.replace(/\D/g, ''))} placeholder="Any" />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Bedrooms" htmlFor="f-beds">
          <Select id="f-beds" value={get('beds')} onChange={(e) => set('beds', e.target.value)}>
            <option value="">Any</option>
            {[1, 2, 3, 4, 5, 6].map((b) => <option key={b} value={b}>{b}+</option>)}
          </Select>
        </Field>
        <Field label="Bathrooms" htmlFor="f-baths">
          <Select id="f-baths" value={get('baths')} onChange={(e) => set('baths', e.target.value)}>
            <option value="">Any</option>
            {[1, 2, 3, 4, 5].map((b) => <option key={b} value={b}>{b}+</option>)}
          </Select>
        </Field>
      </div>
      {active > 0 && <Button variant="outline" className="w-full" onClick={clear} icon={<X className="h-4 w-4" />}>Clear all filters</Button>}
    </div>
  );

  return (
    <div ref={root}>
      <PageHero eyebrow={meta.eyebrow} title={meta.title} text={meta.text} image={meta.img} />
      <section className="bg-pearl py-14 sm:py-20">
        <div className={`container-site grid gap-10 ${desktop ? 'grid-cols-[300px_1fr]' : ''}`}>
          {desktop && <aside>
            <div className="sticky top-28 rounded-2xl bg-white p-6 shadow-card">
              <h2 className="mb-5 flex items-center gap-2 font-display text-xl"><SlidersHorizontal className="h-5 w-5 text-gold-deep" /> Refine search</h2>
              {filters}
            </div>
          </aside>}
          <div ref={resultsRef}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[15px] text-ink/70" aria-live="polite" data-result-count>
                <strong className="text-ink">{results.length}</strong> {results.length === 1 ? 'property' : 'properties'} found{settings.showDemoNotice && <span className="ml-2 text-[12.5px] text-mute">· demonstration listings</span>}
              </p>
              <div className="flex items-center gap-2">
                <button className="flex h-11 items-center gap-2 rounded-full border border-ink/15 bg-white px-4 text-[13.5px] font-semibold lg:hidden" onClick={() => setDrawer(true)}>
                  <SlidersHorizontal className="h-4 w-4" /> Filters {active > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[11px] text-ink">{active}</span>}
                </button>
                <label htmlFor="f-sort" className="sr-only">Sort by</label>
                <Select id="f-sort" value={get('sort') || 'newest'} onChange={(e) => set('sort', e.target.value === 'newest' ? '' : e.target.value)} className="!h-11 !w-auto !rounded-full !text-[13.5px]">
                  <option value="newest">Newest first</option>
                  <option value="price_asc">Price: low to high</option>
                  <option value="price_desc">Price: high to low</option>
                  <option value="area_desc">Largest area</option>
                </Select>
              </div>
            </div>
            {shown.length === 0 ? (
              <EmptyState icon={<SearchX className="h-6 w-6" />} title="No properties match your search" text="Try widening your price range or choosing another location. Our advisors can also search off-market options for you." action={<Button onClick={clear}>Reset filters</Button>} />
            ) : (
              <div className="grid gap-7 sm:grid-cols-2 xl:grid-cols-3">
                {shown.map((p, k) => <PropertyCard key={p.id} p={p} index={k} location={locMap[p.locationId]} category={catMap[p.categoryId]} />)}
              </div>
            )}
            {pages > 1 && (
              <nav className="mt-12 flex items-center justify-center gap-2" aria-label="Pagination">
                <button disabled={cur === 1} onClick={() => goPage(cur - 1)} className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 bg-white disabled:opacity-40" aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
                {Array.from({ length: pages }, (_, k) => k + 1).map((n) => (
                  <button key={n} onClick={() => goPage(n)} aria-current={n === cur ? 'page' : undefined} className={`h-11 min-w-11 rounded-full px-3 text-sm font-semibold ${n === cur ? 'bg-ink text-gold' : 'border border-ink/15 bg-white'}`}>{n}</button>
                ))}
                <button disabled={cur === pages} onClick={() => goPage(cur + 1)} className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 bg-white disabled:opacity-40" aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
              </nav>
            )}
          </div>
        </div>
      </section>
      {drawer && !desktop && (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 animate-fadeIn bg-ink/60" onClick={() => setDrawer(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[88vh] animate-fadeUp overflow-y-auto rounded-t-3xl bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-2xl">Filters</h2>
              <button onClick={() => setDrawer(false)} className="grid h-10 w-10 place-items-center rounded-full border border-ink/10" aria-label="Close filters"><X className="h-5 w-5" /></button>
            </div>
            {filters}
            <Button className="mt-5 w-full" size="lg" onClick={() => setDrawer(false)}>Show {results.length} results</Button>
          </div>
        </div>
      )}
    </div>
  );
}
