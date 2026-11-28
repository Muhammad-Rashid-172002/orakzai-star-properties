import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { FolderTree, ImagePlus, MapPin, Pencil, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { categories as catRepo, locations as locRepo, site, useDB, getDB, uid } from '@/lib/store';
import { compressImage, IMG } from '@/lib/images';
import { isEmail, isPhone } from '@/lib/format';
import { useDocumentTitle } from '@/lib/hooks';
import { PageHeader, Panel, th, td } from '@/components/admin/AdminUI';
import { Button } from '@/components/ui/Button';
import { EmptyState, Modal, useFeedback } from '@/components/ui/Feedback';
import { Field, Input, Select, Textarea, Toggle } from '@/components/ui/Form';
import { Img } from '@/components/ui/Img';
import type { Category, CompanyInfo, Location, Settings, SiteContent } from '@/lib/types';

/* ================= CATEGORIES ================= */
export function Categories() {
  useDocumentTitle('Categories');
  const { categories, properties } = useDB();
  const { toast, confirm } = useFeedback();
  const [edit, setEdit] = useState<Category | 'new' | null>(null);
  const [name, setName] = useState('');
  const [seg, setSeg] = useState<Category['segment']>('residential');
  const [err, setErr] = useState('');
  const openEdit = (c: Category | 'new') => {
    setEdit(c);
    setName(c === 'new' ? '' : c.name);
    setSeg(c === 'new' ? 'residential' : c.segment);
    setErr('');
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (n.length < 2) return setErr('Enter a category name.');
    if (categories.some((c) => c.name.toLowerCase() === n.toLowerCase() && (edit === 'new' || c.id !== edit?.id))) return setErr('This category already exists.');
    if (edit === 'new') catRepo.create({ name: n, segment: seg }); else if (edit) catRepo.update(edit.id, { name: n, segment: seg });
    toast('success', edit === 'new' ? 'Category added' : 'Category updated', n);
    setEdit(null);
  };
  const del = async (c: Category) => {
    if (!(await confirm({ title: 'Delete category?', message: `"${c.name}" will be removed.`, confirmLabel: 'Delete', danger: true }))) return;
    try { catRepo.remove(c.id); toast('success', 'Category deleted'); } catch (e) { toast('error', 'Cannot delete', (e as Error).message); }
  };
  return (
    <div>
      <PageHeader title="Property categories" text="Used in listing forms and website filters." actions={<Button size="sm" onClick={() => openEdit('new')} icon={<Plus className="h-4 w-4" />}>Add category</Button>} />
      <Panel pad={false}>
        {categories.length === 0 ? <div className="p-6"><EmptyState icon={<FolderTree className="h-6 w-6" />} title="No categories" text="Add categories such as Apartment or Villa." /></div> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px]">
              <thead className="bg-pearl/60"><tr><th className={th}>Name</th><th className={th}>Segment</th><th className={th}>Listings</th><th className={`${th} text-right`}>Actions</th></tr></thead>
              <tbody className="divide-y divide-ink/[.05]">
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td className={`${td} font-semibold`}>{c.name}</td>
                    <td className={td}><span className="rounded-full bg-pearl px-2.5 py-1 text-[12px] font-semibold capitalize">{c.segment}</span></td>
                    <td className={td}>{properties.filter((p) => p.categoryId === c.id).length}</td>
                    <td className={`${td} text-right`}>
                      <button onClick={() => openEdit(c)} className="mr-1 inline-grid h-9 w-9 place-items-center rounded-lg text-ink/60 hover:bg-pearl" aria-label={`Edit ${c.name}`}><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => del(c)} className="inline-grid h-9 w-9 place-items-center rounded-lg text-red-500 hover:bg-red-50" aria-label={`Delete ${c.name}`}><Trash2 className="h-4 w-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit === 'new' ? 'Add category' : 'Edit category'} width="max-w-md">
        <form onSubmit={save} className="space-y-4" noValidate>
          <Field label="Name" required error={err} htmlFor="cat-name"><Input id="cat-name" value={name} invalid={!!err} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Segment" htmlFor="cat-seg">
            <Select id="cat-seg" value={seg} onChange={(e) => setSeg(e.target.value as Category['segment'])}><option value="residential">Residential</option><option value="commercial">Commercial</option></Select>
          </Field>
          <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>
    </div>
  );
}

/* ================= LOCATIONS ================= */
export function Locations() {
  useDocumentTitle('Locations');
  const { locations, properties } = useDB();
  const { toast, confirm } = useFeedback();
  const [edit, setEdit] = useState<Location | 'new' | null>(null);
  const [f, setF] = useState({ name: '', description: '', image: '' });
  const [err, setErr] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const openEdit = (l: Location | 'new') => {
    setEdit(l);
    setF(l === 'new' ? { name: '', description: '', image: IMG.burjKhalifaDay } : { name: l.name, description: l.description, image: l.image });
    setErr('');
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (f.name.trim().length < 2) return setErr('Enter a location name.');
    try {
      if (edit === 'new') locRepo.create({ ...f, name: f.name.trim() }); else if (edit) locRepo.update(edit.id, { ...f, name: f.name.trim() });
      toast('success', edit === 'new' ? 'Location added' : 'Location updated', f.name);
      setEdit(null);
    } catch (e2) { toast('error', 'Could not save', (e2 as Error).message); }
  };
  const del = async (l: Location) => {
    if (!(await confirm({ title: 'Delete location?', message: `"${l.name}" will be removed.`, confirmLabel: 'Delete', danger: true }))) return;
    try { locRepo.remove(l.id); toast('success', 'Location deleted'); } catch (e) { toast('error', 'Cannot delete', (e as Error).message); }
  };
  return (
    <div>
      <PageHeader title="Locations" text="Communities shown in search, filters and the featured locations section." actions={<Button size="sm" onClick={() => openEdit('new')} icon={<Plus className="h-4 w-4" />}>Add location</Button>} />
      {locations.length === 0 ? <EmptyState icon={<MapPin className="h-6 w-6" />} title="No locations" text="Add the communities you cover." /> : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {locations.map((l) => (
            <article key={l.id} className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-ink/[.04]">
              <Img src={l.image} alt={l.name} width={600} sizes="400px" wrapperClass="aspect-[16/9]" />
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div><p className="text-[16px] font-bold">{l.name}</p><p className="text-[12.5px] text-mute">{properties.filter((p) => p.locationId === l.id).length} listings</p></div>
                  <div className="flex">
                    <button onClick={() => openEdit(l)} className="grid h-9 w-9 place-items-center rounded-lg text-ink/60 hover:bg-pearl" aria-label={`Edit ${l.name}`}><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => del(l)} className="grid h-9 w-9 place-items-center rounded-lg text-red-500 hover:bg-red-50" aria-label={`Delete ${l.name}`}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 text-[13.5px] text-ink/65">{l.description}</p>
              </div>
            </article>
          ))}
        </div>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit === 'new' ? 'Add location' : 'Edit location'}>
        <form onSubmit={save} className="space-y-4" noValidate>
          <Field label="Name" required error={err} htmlFor="loc-name"><Input id="loc-name" value={f.name} invalid={!!err} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="Description" htmlFor="loc-desc"><Textarea id="loc-desc" className="!min-h-[90px]" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
          <div>
            <p className="mb-1.5 text-[13px] font-semibold text-ink/80">Cover image</p>
            <div className="flex items-center gap-3">
              <Img src={f.image} alt="" width={300} sizes="120px" wrapperClass="h-16 w-24 rounded-lg" />
              <input ref={file} type="file" accept="image/*" className="hidden" onChange={async (e) => { const fl = e.target.files?.[0]; if (fl) { try { setF({ ...f, image: await compressImage(fl, 1400) }); } catch (x) { toast('error', (x as Error).message); } } }} />
              <Button variant="outline" size="sm" onClick={() => file.current?.click()} icon={<ImagePlus className="h-4 w-4" />}>Upload image</Button>
            </div>
          </div>
          <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>
    </div>
  );
}

/* ---------- shared form shell ---------- */
function FormShell({ title, text, onSubmit, children, saving }: { title: string; text: string; onSubmit: (e: FormEvent) => void; children: ReactNode; saving?: boolean }) {
  return (
    <form onSubmit={onSubmit} noValidate>
      <PageHeader title={title} text={text} actions={<Button type="submit" size="sm" loading={saving} icon={<Save className="h-4 w-4" />}>Save changes</Button>} />
      <div className="space-y-6">{children}</div>
      <div className="mt-6 flex justify-end"><Button type="submit" loading={saving} icon={<Save className="h-4 w-4" />}>Save changes</Button></div>
    </form>
  );
}

/* ================= CONTENT ================= */
export function ContentPage() {
  useDocumentTitle('Website content');
  const { content } = useDB();
  const { toast } = useFeedback();
  const [c, setC] = useState<SiteContent>(content);
  const set = <K extends keyof SiteContent>(k: K, v: SiteContent[K]) => setC((s) => ({ ...s, [k]: v }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (c.heroTitle.trim().length < 5) return toast('error', 'Hero headline is too short');
    site.setContent(c);
    toast('success', 'Website content saved', 'The homepage has been updated.');
  };
  return (
    <FormShell title="Website content" text="Edit the homepage copy, statistics and testimonials." onSubmit={submit}>
      <Panel title="Hero section">
        <div className="grid gap-4">
          <Field label="Eyebrow" htmlFor="c-eye"><Input id="c-eye" value={c.heroEyebrow} onChange={(e) => set('heroEyebrow', e.target.value)} /></Field>
          <Field label="Headline" required htmlFor="c-title"><Input id="c-title" value={c.heroTitle} onChange={(e) => set('heroTitle', e.target.value)} /></Field>
          <Field label="Supporting text" htmlFor="c-sub"><Textarea id="c-sub" value={c.heroSubtitle} onChange={(e) => set('heroSubtitle', e.target.value)} className="!min-h-[90px]" /></Field>
        </div>
      </Panel>
      <Panel title="Company introduction">
        <div className="grid gap-4">
          <Field label="Title" htmlFor="c-it"><Input id="c-it" value={c.introTitle} onChange={(e) => set('introTitle', e.target.value)} /></Field>
          <Field label="Text" htmlFor="c-ix"><Textarea id="c-ix" value={c.introText} onChange={(e) => set('introText', e.target.value)} className="!min-h-[130px]" /></Field>
        </div>
      </Panel>
      <Panel title="Animated statistics">
        <div className="grid gap-4 md:grid-cols-2">
          {c.stats.map((s, i) => (
            <div key={s.id} className="grid grid-cols-[90px_70px_1fr] gap-2 rounded-xl bg-pearl p-3">
              <Input aria-label="Value" type="number" value={s.value} onChange={(e) => set('stats', c.stats.map((x, k) => (k === i ? { ...x, value: Number(e.target.value) || 0 } : x)))} />
              <Input aria-label="Suffix" value={s.suffix} onChange={(e) => set('stats', c.stats.map((x, k) => (k === i ? { ...x, suffix: e.target.value } : x)))} placeholder="+" />
              <Input aria-label="Label" value={s.label} onChange={(e) => set('stats', c.stats.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Testimonials" action={<Button size="sm" variant="outline" onClick={() => set('testimonials', [...c.testimonials, { id: uid('t'), name: '', role: '', quote: '' }])} icon={<Plus className="h-4 w-4" />}>Add</Button>}>
        <p className="mb-4 rounded-xl bg-gold/[.08] p-3 text-[13px] text-ink/75">Seeded testimonials are samples. Replace them with genuine reviews from real clients (with their permission) before going live.</p>
        <div className="space-y-4">
          {c.testimonials.map((t, i) => (
            <div key={t.id} className="grid gap-3 rounded-xl border border-ink/[.07] p-4 md:grid-cols-[1fr_1fr_auto]">
              <Input aria-label="Client name" placeholder="Client name" value={t.name} onChange={(e) => set('testimonials', c.testimonials.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))} />
              <Input aria-label="Client role" placeholder="e.g. Villa buyer, Palm Jumeirah" value={t.role} onChange={(e) => set('testimonials', c.testimonials.map((x, k) => (k === i ? { ...x, role: e.target.value } : x)))} />
              <button type="button" onClick={() => set('testimonials', c.testimonials.filter((_, k) => k !== i))} className="grid h-12 w-12 place-items-center rounded-xl text-red-500 hover:bg-red-50" aria-label="Remove testimonial"><Trash2 className="h-4 w-4" /></button>
              <Textarea aria-label="Quote" placeholder="Quote" className="!min-h-[80px] md:col-span-3" value={t.quote} onChange={(e) => set('testimonials', c.testimonials.map((x, k) => (k === i ? { ...x, quote: e.target.value } : x)))} />
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Call to action">
        <div className="grid gap-4">
          <Field label="Title" htmlFor="c-ct"><Input id="c-ct" value={c.ctaTitle} onChange={(e) => set('ctaTitle', e.target.value)} /></Field>
          <Field label="Text" htmlFor="c-cx"><Textarea id="c-cx" value={c.ctaText} onChange={(e) => set('ctaText', e.target.value)} className="!min-h-[80px]" /></Field>
        </div>
      </Panel>
    </FormShell>
  );
}

/* ================= COMPANY ================= */
export function Company() {
  useDocumentTitle('Company information');
  const { company } = useDB();
  const { toast } = useFeedback();
  const [c, setC] = useState<CompanyInfo>(company);
  const [err, setErr] = useState<Record<string, string>>({});
  const set = (k: keyof CompanyInfo, v: string) => setC((s) => ({ ...s, [k]: v }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!c.name.trim()) x.name = 'Required';
    if (!isEmail(c.email)) x.email = 'Enter a valid email';
    if (!isPhone(c.phone)) x.phone = 'Enter a valid phone';
    if (c.whatsapp.replace(/\D/g, '').length < 8) x.whatsapp = 'Digits only, international format';
    setErr(x);
    if (Object.keys(x).length) return toast('error', 'Please fix the highlighted fields');
    site.setCompany({ ...c, whatsapp: c.whatsapp.replace(/\D/g, '') });
    toast('success', 'Company information saved', 'Header, footer, contact page and WhatsApp links updated.');
  };
  return (
    <FormShell title="Company information" text="Shown in the header, footer, contact page and WhatsApp buttons." onSubmit={submit}>
      <Panel title="Contact details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Company name" required error={err.name} htmlFor="co-name"><Input id="co-name" value={c.name} invalid={!!err.name} onChange={(e) => set('name', e.target.value)} /></Field>
          <Field label="Tagline" htmlFor="co-tag"><Input id="co-tag" value={c.tagline} onChange={(e) => set('tagline', e.target.value)} /></Field>
          <Field label="Phone" required error={err.phone} htmlFor="co-phone"><Input id="co-phone" value={c.phone} invalid={!!err.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
          <Field label="WhatsApp number" required error={err.whatsapp} hint="Digits only, e.g. 971500000000" htmlFor="co-wa"><Input id="co-wa" value={c.whatsapp} invalid={!!err.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} /></Field>
          <Field label="Email" required error={err.email} htmlFor="co-email"><Input id="co-email" value={c.email} invalid={!!err.email} onChange={(e) => set('email', e.target.value)} /></Field>
          <Field label="Office hours" htmlFor="co-hours"><Input id="co-hours" value={c.hours} onChange={(e) => set('hours', e.target.value)} /></Field>
          <Field label="Address" htmlFor="co-addr" className="sm:col-span-2"><Input id="co-addr" value={c.address} onChange={(e) => set('address', e.target.value)} /></Field>
          <Field label="Google Maps link" htmlFor="co-map"><Input id="co-map" value={c.mapUrl} onChange={(e) => set('mapUrl', e.target.value)} /></Field>
          <Field label="Licence / ORN (optional)" hint="e.g. RERA ORN — shown in the footer" htmlFor="co-lic"><Input id="co-lic" value={c.licence} onChange={(e) => set('licence', e.target.value)} /></Field>
        </div>
      </Panel>
      <Panel title="Social media">
        <div className="grid gap-4 sm:grid-cols-2">
          {(Object.keys(c.socials) as (keyof CompanyInfo['socials'])[]).map((k) => (
            <Field key={k} label={k[0].toUpperCase() + k.slice(1)} htmlFor={`co-${k}`}><Input id={`co-${k}`} value={c.socials[k]} onChange={(e) => setC((s) => ({ ...s, socials: { ...s.socials, [k]: e.target.value } }))} placeholder="https://" /></Field>
          ))}
        </div>
      </Panel>
    </FormShell>
  );
}

/* ================= SETTINGS ================= */
export function SettingsPage() {
  useDocumentTitle('Settings');
  const { settings } = useDB();
  const { toast, confirm } = useFeedback();
  const [s, setS] = useState<Settings>(settings);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    site.setSettings({ ...s, listingsPerPage: Math.min(48, Math.max(3, s.listingsPerPage)) });
    toast('success', 'Settings saved');
  };
  const reset = async () => {
    if (await confirm({ title: 'Reset demo data?', message: 'All properties, inquiries, agents, content and settings will be restored to the original demo data. Your changes will be lost.', confirmLabel: 'Reset everything', danger: true })) {
      site.reset();
      setS(getDB().settings);
      toast('success', 'Demo data restored');
    }
  };
  const rows: [keyof Settings, string, string][] = [
        ['smoothScroll', 'Cinematic smooth scrolling', 'Inertia scrolling on desktop. Always disabled for reduced-motion users.'],
    ['enableCursor', 'Custom cursor', 'Gold cursor accent on desktop pointers.'],
    ['showDemoNotice', 'Demo content notice', 'Show the small "demonstration content" notes on the website.'],
  ];
  return (
    <FormShell title="General settings" text="Website behaviour and demo data controls." onSubmit={submit}>
      <Panel title="Experience">
        <ul className="divide-y divide-ink/[.06]">
          {rows.map(([k, l, d]) => (
            <li key={k} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
              <div><p className="text-[14.5px] font-semibold">{l}</p><p className="text-[13px] text-mute">{d}</p></div>
              <Toggle checked={s[k] as boolean} onChange={(v) => setS({ ...s, [k]: v })} label={l} />
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Listings">
        <Field label="Listings per page" htmlFor="st-per" hint="Between 3 and 48" className="max-w-xs">
          <Input id="st-per" type="number" min={3} max={48} value={s.listingsPerPage} onChange={(e) => setS({ ...s, listingsPerPage: Number(e.target.value) || 9 })} />
        </Field>
      </Panel>
      <Panel title="Demo data">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14px] text-ink/70">Data is stored in this browser (localStorage). Reset to restore the original demo listings before a presentation.</p>
          <Button variant="danger" onClick={reset} icon={<RotateCcw className="h-4 w-4" />} data-reset>Reset demo data</Button>
        </div>
      </Panel>
    </FormShell>
  );
}

/* ================= PROFILE ================= */
export function Profile() {
  useDocumentTitle('My profile');
  const { admin } = useDB();
  const { toast } = useFeedback();
  const [p, setP] = useState({ name: admin.name, email: admin.email, phone: admin.phone, role: admin.role });
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const saveProfile = (e: FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (p.name.trim().length < 2) x.name = 'Enter your name';
    if (!isEmail(p.email)) x.email = 'Enter a valid email';
    setErr(x);
    if (Object.keys(x).length) return;
    site.setAdmin({ ...admin, ...p, name: p.name.trim(), email: p.email.trim() });
    toast('success', 'Profile updated');
  };
  const savePw = (e: FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (pw.current !== admin.password) x.current = 'Current password is incorrect';
    if (pw.next.length < 8) x.next = 'Use at least 8 characters';
    if (pw.next !== pw.confirm) x.confirm = 'Passwords do not match';
    setErr(x);
    if (Object.keys(x).length) return;
    site.setAdmin({ ...admin, password: pw.next });
    setPw({ current: '', next: '', confirm: '' });
    toast('success', 'Password changed', 'Use the new password next time you sign in.');
  };
  return (
    <div>
      <PageHeader title="My profile" text="Your administrator account." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Account details">
          <form onSubmit={saveProfile} noValidate className="grid gap-4">
            <Field label="Name" required error={err.name} htmlFor="pr-name"><Input id="pr-name" value={p.name} invalid={!!err.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></Field>
            <Field label="Email (sign-in)" required error={err.email} htmlFor="pr-email"><Input id="pr-email" value={p.email} invalid={!!err.email} onChange={(e) => setP({ ...p, email: e.target.value })} /></Field>
            <Field label="Phone" htmlFor="pr-phone"><Input id="pr-phone" value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} /></Field>
            <Field label="Role" htmlFor="pr-role"><Input id="pr-role" value={p.role} onChange={(e) => setP({ ...p, role: e.target.value })} /></Field>
            <div><Button type="submit" icon={<Save className="h-4 w-4" />}>Save profile</Button></div>
          </form>
        </Panel>
        <Panel title="Change password">
          <form onSubmit={savePw} noValidate className="grid gap-4">
            <Field label="Current password" error={err.current} htmlFor="pw-cur"><Input id="pw-cur" type="password" value={pw.current} invalid={!!err.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} autoComplete="current-password" /></Field>
            <Field label="New password" error={err.next} htmlFor="pw-new"><Input id="pw-new" type="password" value={pw.next} invalid={!!err.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" /></Field>
            <Field label="Confirm new password" error={err.confirm} htmlFor="pw-conf"><Input id="pw-conf" type="password" value={pw.confirm} invalid={!!err.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" /></Field>
            <p className="text-[12.5px] text-mute">Demo only: passwords are stored in this browser. Production will use a secure authentication provider.</p>
            <div><Button type="submit" variant="dark">Update password</Button></div>
          </form>
        </Panel>
      </div>
    </div>
  );
}
