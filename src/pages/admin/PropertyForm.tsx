import { useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, ImagePlus, Images, Link2, Loader2, Plus, Save, Star, Trash2, Upload, X } from 'lucide-react';
import { properties as repo, StorageFullError, useDB, type PropertyInput } from '@/lib/store';
import { compressImage, IMAGE_LIBRARY, sized } from '@/lib/images';
import { STATUS_LABEL, num } from '@/lib/format';
import { useDocumentTitle } from '@/lib/hooks';
import { PageHeader, Panel } from '@/components/admin/AdminUI';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea, Toggle } from '@/components/ui/Form';
import { Modal, EmptyState, useFeedback } from '@/components/ui/Feedback';
import { Img } from '@/components/ui/Img';

const AMENITY_SUGGESTIONS = ['Private pool', 'Swimming pool', 'Gym', 'Concierge', 'Covered parking', '24/7 security', 'Balcony', 'Maid room', 'Private garden', 'Smart home', 'Spa', 'Private beach', 'Children\'s play area', 'BBQ area', 'Built-in wardrobes', 'Central A/C', 'Pantry', 'Meeting rooms', 'Metro access', 'Pets allowed', 'Sea view', 'Valet parking'];

function TagInput({ id, values, onChange, suggestions = [], placeholder }: { id: string; values: string[]; onChange: (v: string[]) => void; suggestions?: string[]; placeholder: string }) {
  const [t, setT] = useState('');
  const add = (v: string) => {
    const s = v.trim();
    if (s && !values.some((x) => x.toLowerCase() === s.toLowerCase())) onChange([...values, s]);
    setT('');
  };
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(t); }
    if (e.key === 'Backspace' && !t && values.length) onChange(values.slice(0, -1));
  };
  const left = suggestions.filter((s) => !values.includes(s));
  return (
    <div>
      <div className="flex min-h-12 flex-wrap items-center gap-2 rounded-xl border border-ink/12 bg-white p-2 focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/40">
        {values.map((v) => (
          <span key={v} className="flex items-center gap-1 rounded-full bg-pearl px-3 py-1 text-[13px] font-medium">
            {v}
            <button type="button" onClick={() => onChange(values.filter((x) => x !== v))} aria-label={`Remove ${v}`} className="text-ink/40 hover:text-red-600"><X className="h-3.5 w-3.5" /></button>
          </span>
        ))}
        <input id={id} value={t} onChange={(e) => setT(e.target.value)} onKeyDown={key} onBlur={() => t && add(t)} placeholder={values.length ? '' : placeholder} className="min-w-[160px] flex-1 bg-transparent px-2 text-[15px] outline-none" />
      </div>
      {left.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {left.slice(0, 14).map((s) => <button type="button" key={s} onClick={() => add(s)} className="rounded-full border border-dashed border-ink/20 px-2.5 py-1 text-[12px] text-ink/60 hover:border-gold hover:text-ink"><Plus className="-mt-0.5 mr-0.5 inline h-3 w-3" />{s}</button>)}
        </div>
      )}
    </div>
  );
}

type Errors = Partial<Record<'title' | 'description' | 'price' | 'categoryId' | 'locationId' | 'area' | 'images' | 'bathrooms' | 'bedrooms', string>>;

export default function PropertyForm() {
  const { id } = useParams();
  const editing = !!id;
  const { properties, categories, locations, agents } = useDB();
  const existing = properties.find((p) => p.id === id);
  useDocumentTitle(editing ? 'Edit property' : 'Add property');
  const nav = useNavigate();
  const { toast } = useFeedback();
  const fileRef = useRef<HTMLInputElement>(null);

  const initial: PropertyInput = useMemo(
    () =>
      existing
        ? (({ id: _i, reference: _r, createdAt: _c, updatedAt: _u, isDemo: _d, ...rest }) => rest)(existing)
        : {
            title: '', description: '', listingType: 'sale', status: 'available', price: 0, categoryId: categories[0]?.id ?? '', locationId: locations[0]?.id ?? '',
            bedrooms: 1, bathrooms: 1, area: 0, parking: 1, furnishing: 'unfurnished', completion: 'ready', images: [], amenities: [], features: [], featured: false,
            agentId: agents.find((a) => a.active)?.id ?? null,
          },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id],
  );
  const [f, setF] = useState<PropertyInput>(initial);
  const [err, setErr] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [lib, setLib] = useState(false);
  const [url, setUrl] = useState('');
  const upd = <K extends keyof PropertyInput>(k: K, v: PropertyInput[K]) => setF((s) => ({ ...s, [k]: v }));

  if (editing && !existing)
    return <EmptyState icon={<Images className="h-6 w-6" />} title="Property not found" text="It may have been deleted." action={<Link to="/admin/properties" className="font-semibold text-gold-deep">Back to properties</Link>} />;

  const validate = () => {
    const e: Errors = {};
    if (f.title.trim().length < 5) e.title = 'Title must be at least 5 characters.';
    if (f.description.trim().length < 30) e.description = 'Description should be at least 30 characters.';
    if (!(f.price > 0)) e.price = 'Enter a price in AED.';
    if (!f.categoryId) e.categoryId = 'Choose a category.';
    if (!f.locationId) e.locationId = 'Choose a location.';
    if (!(f.area > 0)) e.area = 'Enter the built-up area.';
    if (f.bedrooms < 0 || f.bedrooms > 20) e.bedrooms = 'Bedrooms must be 0–20.';
    if (f.bathrooms < 0 || f.bathrooms > 20) e.bathrooms = 'Bathrooms must be 0–20.';
    if (f.images.length === 0) e.images = 'Add at least one image.';
    setErr(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) {
      toast('error', 'Please fix the highlighted fields');
      document.querySelector('[aria-invalid="true"], [data-img-error]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 350));
    const data = { ...f, title: f.title.trim(), description: f.description.trim() };
    try {
      if (editing && existing) {
        repo.update(existing.id, data);
        toast('success', 'Property updated', 'Changes are live on the website.');
      } else {
        const p = repo.create(data);
        toast('success', 'Property published', `${p.reference} is now live.`);
      }
      nav('/admin/properties');
    } catch (e) {
      toast('error', 'Could not save', e instanceof StorageFullError ? e.message : (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    const out: string[] = [];
    for (const file of Array.from(files).slice(0, 10)) {
      try {
        out.push(await compressImage(file));
      } catch (e) {
        toast('error', file.name, (e as Error).message);
      }
    }
    setF((s) => ({ ...s, images: [...s.images, ...out] }));
    setUploading(false);
    if (out.length) toast('success', `${out.length} image${out.length > 1 ? 's' : ''} added`);
    if (fileRef.current) fileRef.current.value = '';
  };
  const addUrl = () => {
    if (!/^https?:\/\/\S+$/i.test(url.trim())) return toast('error', 'Enter a valid image URL starting with https://');
    upd('images', [...f.images, url.trim()]);
    setUrl('');
  };
  const move = (i: number, d: number) => {
    const a = [...f.images];
    const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    upd('images', a);
  };
  const numIn = (k: 'price' | 'bedrooms' | 'bathrooms' | 'area' | 'parking') => (e: { target: { value: string } }) => upd(k, Number(e.target.value.replace(/[^\d]/g, '')) || 0);

  return (
    <form onSubmit={submit} noValidate data-property-form>
      <PageHeader
        title={editing ? 'Edit property' : 'Add new property'}
        text={editing ? `${existing?.reference} · last updated ${new Date(existing!.updatedAt).toLocaleString('en-GB')}` : 'Published listings appear on the website instantly.'}
        actions={
          <>
            <Link to="/admin/properties" className="inline-flex h-9 items-center gap-2 rounded-full border border-ink/15 bg-white px-4 text-[13px] font-semibold"><ArrowLeft className="h-4 w-4" /> Cancel</Link>
            <Button type="submit" size="sm" loading={saving} icon={<Save className="h-4 w-4" />} data-save>{editing ? 'Save changes' : 'Publish property'}</Button>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Panel title="Listing details">
            <div className="grid gap-4">
              <Field label="Property title" required error={err.title} htmlFor="pf-title">
                <Input id="pf-title" value={f.title} invalid={!!err.title} onChange={(e) => upd('title', e.target.value)} placeholder="e.g. Sky Penthouse with Burj Khalifa Views" maxLength={110} />
              </Field>
              <Field label="Description" required error={err.description} hint={`${f.description.length} characters`} htmlFor="pf-desc">
                <Textarea id="pf-desc" value={f.description} invalid={!!err.description} onChange={(e) => upd('description', e.target.value)} className="min-h-[180px]" placeholder="Describe the property, views, finishes and lifestyle…" />
              </Field>
            </div>
          </Panel>

          <Panel title="Price & specifications">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Listing type" required htmlFor="pf-type">
                <Select id="pf-type" value={f.listingType} onChange={(e) => upd('listingType', e.target.value as PropertyInput['listingType'])}>
                  <option value="sale">For sale</option><option value="rent">For rent</option>
                </Select>
              </Field>
              <Field label={f.listingType === 'rent' ? 'Annual rent (AED)' : 'Price (AED)'} required error={err.price} hint={f.price ? `AED ${num(f.price)}` : undefined} htmlFor="pf-price">
                <Input id="pf-price" inputMode="numeric" value={f.price || ''} invalid={!!err.price} onChange={numIn('price')} placeholder="0" />
              </Field>
              <Field label="Area (sq ft)" required error={err.area} htmlFor="pf-area">
                <Input id="pf-area" inputMode="numeric" value={f.area || ''} invalid={!!err.area} onChange={numIn('area')} placeholder="0" />
              </Field>
              <Field label="Category" required error={err.categoryId} htmlFor="pf-cat">
                <Select id="pf-cat" value={f.categoryId} invalid={!!err.categoryId} onChange={(e) => upd('categoryId', e.target.value)}>
                  <option value="">Select</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
              </Field>
              <Field label="Location" required error={err.locationId} htmlFor="pf-loc">
                <Select id="pf-loc" value={f.locationId} invalid={!!err.locationId} onChange={(e) => upd('locationId', e.target.value)}>
                  <option value="">Select</option>
                  {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </Select>
              </Field>
              <Field label="Bedrooms" hint="0 = studio / not applicable" error={err.bedrooms} htmlFor="pf-beds">
                <Input id="pf-beds" type="number" min={0} max={20} value={f.bedrooms} invalid={!!err.bedrooms} onChange={numIn('bedrooms')} />
              </Field>
              <Field label="Bathrooms" error={err.bathrooms} htmlFor="pf-baths">
                <Input id="pf-baths" type="number" min={0} max={20} value={f.bathrooms} invalid={!!err.bathrooms} onChange={numIn('bathrooms')} />
              </Field>
              <Field label="Parking spaces" htmlFor="pf-park">
                <Input id="pf-park" type="number" min={0} max={20} value={f.parking} onChange={numIn('parking')} />
              </Field>
              <Field label="Furnishing" htmlFor="pf-furn">
                <Select id="pf-furn" value={f.furnishing} onChange={(e) => upd('furnishing', e.target.value as PropertyInput['furnishing'])}>
                  <option value="furnished">Furnished</option><option value="semi_furnished">Semi-furnished</option><option value="unfurnished">Unfurnished</option>
                </Select>
              </Field>
              <Field label="Completion" htmlFor="pf-comp">
                <Select id="pf-comp" value={f.completion} onChange={(e) => upd('completion', e.target.value as PropertyInput['completion'])}>
                  <option value="ready">Ready</option><option value="off_plan">Off-plan</option>
                </Select>
              </Field>
            </div>
          </Panel>

          <Panel title="Images" action={<span className="text-[12.5px] text-mute">First image is the cover</span>}>
            <div className="flex flex-wrap gap-2">
              <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} id="pf-files" data-file-input />
              <Button variant="dark" size="sm" onClick={() => fileRef.current?.click()} loading={uploading} icon={<Upload className="h-4 w-4" />}>Upload from device</Button>
              <Button variant="outline" size="sm" onClick={() => setLib(true)} icon={<Images className="h-4 w-4" />} data-open-library>Choose from library</Button>
            </div>
            <div className="mt-3 flex gap-2">
              <div className="relative flex-1">
                <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
                <Input aria-label="Image URL" className="!h-10 pl-10 text-[14px]" placeholder="…or paste an image URL" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addUrl(); } }} />
              </div>
              <Button variant="outline" size="sm" className="!h-10" onClick={addUrl}>Add</Button>
            </div>
            {err.images && <p className="mt-3 text-[13px] font-medium text-red-600" data-img-error>{err.images}</p>}
            {uploading && <p className="mt-3 flex items-center gap-2 text-[13px] text-mute"><Loader2 className="h-4 w-4 animate-spin" /> Optimising images…</p>}
            {f.images.length > 0 ? (
              <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" data-image-list>
                {f.images.map((src, i) => (
                  <li key={src.slice(0, 80) + i} className={`group relative overflow-hidden rounded-xl ring-2 ${i === 0 ? 'ring-gold' : 'ring-transparent'}`}>
                    <Img src={src} alt={`Image ${i + 1}`} width={400} sizes="200px" wrapperClass="aspect-[4/3]" />
                    {i === 0 && <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-[11px] font-bold text-ink"><Star className="h-3 w-3 fill-ink" /> Cover</span>}
                    <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-ink/80 to-transparent p-2">
                      <div className="flex gap-1">
                        <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-ink disabled:opacity-40" aria-label="Move left"><ChevronLeft className="h-4 w-4" /></button>
                        <button type="button" onClick={() => move(i, 1)} disabled={i === f.images.length - 1} className="grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-ink disabled:opacity-40" aria-label="Move right"><ChevronRight className="h-4 w-4" /></button>
                      </div>
                      <div className="flex gap-1">
                        {i !== 0 && <button type="button" onClick={() => upd('images', [src, ...f.images.filter((_, k) => k !== i)])} className="grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-gold-deep" aria-label="Set as cover"><Star className="h-4 w-4" /></button>}
                        <button type="button" onClick={() => upd('images', f.images.filter((_, k) => k !== i))} className="grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-red-600" aria-label="Remove image"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <button type="button" onClick={() => fileRef.current?.click()} className="mt-5 flex w-full flex-col items-center rounded-2xl border-2 border-dashed border-ink/15 py-10 text-mute transition hover:border-gold hover:text-ink">
                <ImagePlus className="h-8 w-8" strokeWidth={1.3} />
                <span className="mt-2 text-[14px] font-semibold">Drop in property photos</span>
                <span className="text-[12.5px]">JPG or PNG · automatically optimised</span>
              </button>
            )}
          </Panel>

          <Panel title="Amenities & key features">
            <div className="grid gap-5">
              <Field label="Amenities" hint="Press Enter to add, or pick a suggestion" htmlFor="pf-amen">
                <TagInput id="pf-amen" values={f.amenities} onChange={(v) => upd('amenities', v)} suggestions={AMENITY_SUGGESTIONS} placeholder="e.g. Private pool" />
              </Field>
              <Field label="Key features (highlights)" hint="Shown as highlights on the property page" htmlFor="pf-feat">
                <TagInput id="pf-feat" values={f.features} onChange={(v) => upd('features', v)} placeholder="e.g. Burj Khalifa views" />
              </Field>
            </div>
          </Panel>
        </div>

        <div className="space-y-6 xl:sticky xl:top-24 xl:self-start">
          <Panel title="Publishing">
            <div className="space-y-4">
              <Field label="Listing status" htmlFor="pf-status" hint="Draft, sold and rented listings are hidden from the website.">
                <Select id="pf-status" value={f.status} onChange={(e) => upd('status', e.target.value as PropertyInput['status'])}>
                  {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </Select>
              </Field>
              <div className="flex items-center justify-between rounded-xl bg-pearl p-4">
                <div><p className="text-[14px] font-semibold">Featured property</p><p className="text-[12.5px] text-mute">Show in the signature collection</p></div>
                <Toggle id="pf-featured" checked={f.featured} onChange={(v) => upd('featured', v)} label="Featured property" />
              </div>
              <Field label="Assigned agent" htmlFor="pf-agent">
                <Select id="pf-agent" value={f.agentId ?? ''} onChange={(e) => upd('agentId', e.target.value || null)}>
                  <option value="">Unassigned (company contact)</option>
                  {agents.map((a) => <option key={a.id} value={a.id}>{a.name}{a.active ? '' : ' (inactive)'}</option>)}
                </Select>
              </Field>
              <Button type="submit" className="w-full" loading={saving} icon={<Save className="h-4 w-4" />}>{editing ? 'Save changes' : 'Publish property'}</Button>
              {editing && existing && <Link to={`/properties/${existing.id}`} target="_blank" className="block text-center text-[13px] font-semibold text-gold-deep hover:underline">Preview on website ↗</Link>}
            </div>
          </Panel>
          {f.images[0] && (
            <Panel title="Card preview">
              <div className="overflow-hidden rounded-xl ring-1 ring-ink/5">
                <Img src={f.images[0]} alt="" width={600} sizes="320px" wrapperClass="aspect-[4/3]" />
                <div className="p-4">
                  <p className="line-clamp-2 font-display text-lg">{f.title || 'Property title'}</p>
                  <p className="mt-1 text-[14px] font-semibold text-gold-deep">AED {num(f.price)}{f.listingType === 'rent' ? ' / year' : ''}</p>
                </div>
              </div>
            </Panel>
          )}
        </div>
      </div>

      <Modal open={lib} onClose={() => setLib(false)} title="Image library" width="max-w-4xl" footer={<Button onClick={() => setLib(false)}>Done</Button>}>
        <p className="mb-4 text-[13.5px] text-mute">Click to add or remove. Demo photography via Unsplash — replace with your own listing photos before launch.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" data-library>
          {IMAGE_LIBRARY.map((im) => {
            const on = f.images.includes(im.src);
            return (
              <button type="button" key={im.src} onClick={() => upd('images', on ? f.images.filter((x) => x !== im.src) : [...f.images, im.src])} className={`group relative overflow-hidden rounded-xl text-left ring-2 transition ${on ? 'ring-gold' : 'ring-transparent hover:ring-ink/20'}`} aria-pressed={on}>
                <Img src={sized(im.src, 400)} alt={im.label} width={400} sizes="200px" wrapperClass="aspect-[4/3]" />
                <span className="block truncate px-2 py-1.5 text-[12px] font-medium">{im.label}</span>
                {on && <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-gold text-[12px] font-bold text-ink">{f.images.indexOf(im.src) + 1}</span>}
              </button>
            );
          })}
        </div>
      </Modal>
    </form>
  );
}
