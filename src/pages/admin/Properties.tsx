import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Building2, ExternalLink, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { properties as repo, useDB } from '@/lib/store';
import { priceLabel, STATUS_LABEL } from '@/lib/format';
import { useDocumentTitle } from '@/lib/hooks';
import { PageHeader, Panel, StatusBadge, th, td } from '@/components/admin/AdminUI';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState, useFeedback } from '@/components/ui/Feedback';
import { Img } from '@/components/ui/Img';
import { Input, Select } from '@/components/ui/Form';
import type { Property, PropertyStatus } from '@/lib/types';

export default function Properties() {
  useDocumentTitle('Properties');
  const { properties, locations, categories } = useDB();
  const { toast, confirm } = useFeedback();
  const [sp, setSp] = useSearchParams();
  const get = (k: string) => sp.get(k) ?? '';
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v); else n.delete(k);
    setSp(n, { replace: true });
  };
  const locName = (id: string) => locations.find((l) => l.id === id)?.name ?? '—';
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? '—';

  const rows = useMemo(() => {
    const q = get('q').toLowerCase();
    return properties.filter((p) =>
      (!q || p.title.toLowerCase().includes(q) || p.reference.toLowerCase().includes(q)) &&
      (!get('status') || p.status === get('status')) &&
      (!get('type') || p.listingType === get('type')) &&
      (!get('category') || p.categoryId === get('category')) &&
      (!get('location') || p.locationId === get('location')),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [properties, sp]);

  const del = async (p: Property) => {
    if (await confirm({ title: 'Delete property?', message: `"${p.title}" will be permanently removed from the website. Related inquiries are kept.`, confirmLabel: 'Delete', danger: true })) {
      repo.remove(p.id);
      toast('success', 'Property deleted', p.title);
    }
  };
  const feature = (p: Property) => {
    repo.update(p.id, { featured: !p.featured }, `${p.featured ? 'Unfeatured' : 'Featured'} "${p.title}"`);
    toast('success', p.featured ? 'Removed from featured' : 'Added to featured', p.title);
  };
  const status = (p: Property, s: PropertyStatus) => {
    repo.update(p.id, { status: s }, `Set "${p.title}" to ${STATUS_LABEL[s]}`);
    toast('success', 'Status updated', `${p.title} → ${STATUS_LABEL[s]}`);
  };

  return (
    <div>
      <PageHeader title="Properties" text={`${properties.length} listings in total · changes appear on the website immediately`} actions={<ButtonLink to="/admin/properties/new" size="sm"><Plus className="h-4 w-4" /> Add property</ButtonLink>} />
      <Panel pad={false}>
        <div className="grid gap-3 border-b border-ink/[.06] p-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_repeat(4,1fr)]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
            <Input aria-label="Search properties" className="!h-11 pl-11" placeholder="Search title or reference" value={get('q')} onChange={(e) => set('q', e.target.value)} />
          </div>
          <Select aria-label="Filter by status" className="!h-11" value={get('status')} onChange={(e) => set('status', e.target.value)}>
            <option value="">All statuses</option>
            {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
          <Select aria-label="Filter by listing type" className="!h-11" value={get('type')} onChange={(e) => set('type', e.target.value)}>
            <option value="">Sale & rent</option><option value="sale">Sale</option><option value="rent">Rent</option>
          </Select>
          <Select aria-label="Filter by category" className="!h-11" value={get('category')} onChange={(e) => set('category', e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Select aria-label="Filter by location" className="!h-11" value={get('location')} onChange={(e) => set('location', e.target.value)}>
            <option value="">All locations</option>
            {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </Select>
        </div>
        {rows.length === 0 ? (
          <div className="p-6"><EmptyState icon={<Building2 className="h-6 w-6" />} title={properties.length ? 'No properties match' : 'No properties yet'} text={properties.length ? 'Try a different search or clear the filters.' : 'Add your first listing to publish it on the website.'} action={<ButtonLink to="/admin/properties/new" size="sm"><Plus className="h-4 w-4" /> Add property</ButtonLink>} /></div>
        ) : (
          <>
            {/* desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[900px]" data-admin-properties>
                <thead className="bg-pearl/60">
                  <tr><th className={th}>Property</th><th className={th}>Location</th><th className={th}>Price</th><th className={th}>Type</th><th className={th}>Status</th><th className={th}>Featured</th><th className={`${th} text-right`}>Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-ink/[.05]">
                  {rows.map((p) => (
                    <tr key={p.id} className="hover:bg-pearl/40" data-row={p.id}>
                      <td className={td}>
                        <div className="flex items-center gap-3">
                          <Img src={p.images[0] ?? ''} alt="" width={200} sizes="64px" wrapperClass="h-12 w-16 shrink-0 rounded-lg" />
                          <div className="min-w-0"><Link to={`/admin/properties/${p.id}/edit`} className="line-clamp-1 font-semibold hover:text-gold-deep">{p.title}</Link><p className="text-[12px] text-mute">{p.reference} · {catName(p.categoryId)}</p></div>
                        </div>
                      </td>
                      <td className={`${td} whitespace-nowrap`}>{locName(p.locationId)}</td>
                      <td className={`${td} whitespace-nowrap font-semibold`}>{priceLabel(p)}</td>
                      <td className={td}><span className="rounded-full bg-pearl px-2.5 py-1 text-[12px] font-semibold">{p.listingType === 'sale' ? 'Sale' : 'Rent'}</span></td>
                      <td className={td}>
                        <label className="sr-only" htmlFor={`st-${p.id}`}>Status</label>
                        <select id={`st-${p.id}`} value={p.status} onChange={(e) => status(p, e.target.value as PropertyStatus)} className="h-9 rounded-lg border border-ink/10 bg-white px-2 text-[13px] font-semibold outline-none focus:border-gold">
                          {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                      </td>
                      <td className={td}>
                        <button onClick={() => feature(p)} className={`grid h-9 w-9 place-items-center rounded-lg transition ${p.featured ? 'bg-gold/15 text-gold-deep' : 'text-ink/30 hover:bg-pearl hover:text-ink'}`} aria-label={p.featured ? 'Unfeature' : 'Feature'} aria-pressed={p.featured} data-feature-toggle>
                          <Star className={`h-4 w-4 ${p.featured ? 'fill-gold' : ''}`} />
                        </button>
                      </td>
                      <td className={`${td} text-right`}>
                        <div className="inline-flex gap-1">
                          <Link to={`/properties/${p.id}`} target="_blank" className="grid h-9 w-9 place-items-center rounded-lg text-ink/60 hover:bg-pearl hover:text-ink" aria-label="View on website"><ExternalLink className="h-4 w-4" /></Link>
                          <Link to={`/admin/properties/${p.id}/edit`} className="grid h-9 w-9 place-items-center rounded-lg text-ink/60 hover:bg-pearl hover:text-ink" aria-label="Edit" data-edit><Pencil className="h-4 w-4" /></Link>
                          <button onClick={() => del(p)} className="grid h-9 w-9 place-items-center rounded-lg text-red-500 hover:bg-red-50" aria-label="Delete" data-delete><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* mobile cards */}
            <ul className="divide-y divide-ink/[.06] md:hidden">
              {rows.map((p) => (
                <li key={p.id} className="flex gap-3 p-4">
                  <Img src={p.images[0] ?? ''} alt="" width={240} sizes="96px" wrapperClass="h-20 w-24 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <Link to={`/admin/properties/${p.id}/edit`} className="line-clamp-1 font-semibold">{p.title}</Link>
                    <p className="text-[12.5px] text-mute">{p.reference} · {locName(p.locationId)}</p>
                    <p className="mt-1 text-[13.5px] font-semibold">{priceLabel(p)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <StatusBadge s={p.status} />
                      <button onClick={() => feature(p)} className={`ml-auto grid h-9 w-9 place-items-center rounded-lg ${p.featured ? 'text-gold-deep' : 'text-ink/30'}`} aria-label="Toggle featured"><Star className={`h-4 w-4 ${p.featured ? 'fill-gold' : ''}`} /></button>
                      <Link to={`/admin/properties/${p.id}/edit`} className="grid h-9 w-9 place-items-center rounded-lg text-ink/60" aria-label="Edit"><Pencil className="h-4 w-4" /></Link>
                      <button onClick={() => del(p)} className="grid h-9 w-9 place-items-center rounded-lg text-red-500" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Panel>
    </div>
  );
}
