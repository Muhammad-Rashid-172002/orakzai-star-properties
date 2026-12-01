import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Camera, Eye, Mail, Pencil, Phone, Plus, Trash2, Users } from 'lucide-react';
import { agents as repo, useDB, type AgentInput } from '@/lib/store';
import { compressImage } from '@/lib/images';
import { initials, isEmail, isPhone, priceLabel } from '@/lib/format';
import { useDocumentTitle } from '@/lib/hooks';
import { PageHeader, StatusBadge } from '@/components/admin/AdminUI';
import { Button } from '@/components/ui/Button';
import { EmptyState, Modal, useFeedback } from '@/components/ui/Feedback';
import { Field, Input, Textarea, Toggle } from '@/components/ui/Form';
import type { Agent } from '@/lib/types';

const blank: AgentInput = { name: '', title: '', phone: '', whatsapp: '', email: '', languages: ['English'], specialties: [], bio: '', experienceYears: 1, photo: '', active: true };

function AgentForm({ initial, onDone }: { initial: Agent | null; onDone: () => void }) {
  const { toast } = useFeedback();
  const [f, setF] = useState<AgentInput>(initial ? (({ id: _i, createdAt: _c, isDemo: _d, ...r }) => r)(initial) : blank);
  const [err, setErr] = useState<Record<string, string>>({});
  const [langs, setLangs] = useState(f.languages.join(', '));
  const [spec, setSpec] = useState(f.specialties.join(', '));
  const file = useRef<HTMLInputElement>(null);
  const set = <K extends keyof AgentInput>(k: K, v: AgentInput[K]) => setF((s) => ({ ...s, [k]: v }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (f.name.trim().length < 2) x.name = 'Enter the agent\'s name.';
    if (f.title.trim().length < 2) x.title = 'Enter a job title.';
    if (!isEmail(f.email)) x.email = 'Enter a valid email.';
    if (!isPhone(f.phone)) x.phone = 'Enter a valid phone number.';
    if (f.whatsapp && f.whatsapp.replace(/\D/g, '').length < 8) x.whatsapp = 'Use international format, digits only.';
    setErr(x);
    if (Object.keys(x).length) return;
    const data: AgentInput = {
      ...f, name: f.name.trim(), title: f.title.trim(), email: f.email.trim(),
      whatsapp: (f.whatsapp || f.phone).replace(/\D/g, ''),
      languages: langs.split(',').map((s) => s.trim()).filter(Boolean),
      specialties: spec.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (initial) repo.update(initial.id, data); else repo.create(data);
      toast('success', initial ? 'Agent updated' : 'Agent added', data.name);
      onDone();
    } catch (e2) {
      toast('error', 'Could not save', (e2 as Error).message);
    }
  };
  const onPhoto = async (fl: FileList | null) => {
    if (!fl?.[0]) return;
    try { set('photo', await compressImage(fl[0], 500, 0.8)); } catch (e) { toast('error', (e as Error).message); }
  };
  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2" data-agent-form>
      <div className="flex items-center gap-4 sm:col-span-2">
        <button type="button" onClick={() => file.current?.click()} className="group relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-ink text-gold" aria-label="Upload photo">
          {f.photo ? <img src={f.photo} alt="" className="h-full w-full object-cover" /> : <span className="font-display text-2xl">{initials(f.name || 'A')}</span>}
          <span className="absolute inset-0 grid place-items-center bg-ink/60 opacity-0 transition group-hover:opacity-100"><Camera className="h-5 w-5 text-white" /></span>
        </button>
        <div className="text-[13px] text-mute">Profile photo (optional). Initials are shown when no photo is set.{f.photo && <button type="button" onClick={() => set('photo', '')} className="ml-2 font-semibold text-red-600">Remove</button>}</div>
        <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files)} />
      </div>
      <Field label="Full name" required error={err.name} htmlFor="ag-name"><Input id="ag-name" value={f.name} invalid={!!err.name} onChange={(e) => set('name', e.target.value)} /></Field>
      <Field label="Job title" required error={err.title} htmlFor="ag-title"><Input id="ag-title" value={f.title} invalid={!!err.title} onChange={(e) => set('title', e.target.value)} placeholder="Senior Property Consultant" /></Field>
      <Field label="Email" required error={err.email} htmlFor="ag-email"><Input id="ag-email" type="email" value={f.email} invalid={!!err.email} onChange={(e) => set('email', e.target.value)} /></Field>
      <Field label="Phone" required error={err.phone} htmlFor="ag-phone"><Input id="ag-phone" value={f.phone} invalid={!!err.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+971 50 000 0000" /></Field>
      <Field label="WhatsApp number" error={err.whatsapp} hint="Digits only, e.g. 971500000000. Defaults to phone." htmlFor="ag-wa"><Input id="ag-wa" value={f.whatsapp} invalid={!!err.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} /></Field>
      <Field label="Years of experience" htmlFor="ag-exp"><Input id="ag-exp" type="number" min={0} max={60} value={f.experienceYears} onChange={(e) => set('experienceYears', Math.max(0, Number(e.target.value) || 0))} /></Field>
      <Field label="Languages" hint="Comma separated" htmlFor="ag-lang"><Input id="ag-lang" value={langs} onChange={(e) => setLangs(e.target.value)} /></Field>
      <Field label="Specialties" hint="Comma separated" htmlFor="ag-spec"><Input id="ag-spec" value={spec} onChange={(e) => setSpec(e.target.value)} placeholder="Villas, Palm Jumeirah" /></Field>
      <Field label="Short bio" htmlFor="ag-bio" className="sm:col-span-2"><Textarea id="ag-bio" value={f.bio} onChange={(e) => set('bio', e.target.value)} className="!min-h-[90px]" /></Field>
      <div className="flex items-center justify-between rounded-xl bg-pearl p-4 sm:col-span-2">
        <div><p className="text-[14px] font-semibold">Active</p><p className="text-[12.5px] text-mute">Inactive agents are hidden from the website.</p></div>
        <Toggle checked={f.active} onChange={(v) => set('active', v)} label="Agent active" />
      </div>
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button type="submit">{initial ? 'Save agent' : 'Add agent'}</Button>
      </div>
    </form>
  );
}

export default function Agents() {
  useDocumentTitle('Agents');
  const { agents, properties } = useDB();
  const { toast, confirm } = useFeedback();
  const [edit, setEdit] = useState<Agent | 'new' | null>(null);
  const [view, setView] = useState<Agent | null>(null);
  const assigned = (id: string) => properties.filter((p) => p.agentId === id);
  const del = async (a: Agent) => {
    const n = assigned(a.id).length;
    if (await confirm({ title: 'Remove agent?', message: `${a.name} will be removed.${n ? ` Their ${n} listing${n > 1 ? 's' : ''} will become unassigned.` : ''}`, confirmLabel: 'Remove', danger: true })) {
      repo.remove(a.id);
      toast('success', 'Agent removed', a.name);
    }
  };
  return (
    <div>
      <PageHeader title="Agents" text={`${agents.filter((a) => a.active).length} active of ${agents.length}`} actions={<Button size="sm" onClick={() => setEdit('new')} icon={<Plus className="h-4 w-4" />} data-add-agent>Add agent</Button>} />
      {agents.length === 0 ? (
        <EmptyState icon={<Users className="h-6 w-6" />} title="No agents yet" text="Add your advisors so they appear on the website and can be assigned to listings." action={<Button onClick={() => setEdit('new')}>Add agent</Button>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3" data-agent-list>
          {agents.map((a) => (
            <article key={a.id} className={`rounded-2xl bg-white p-5 shadow-card ring-1 ring-ink/[.04] ${a.active ? '' : 'opacity-70'}`} data-agent={a.name}>
              <div className="flex items-start gap-4">
                {a.photo ? <img src={a.photo} alt="" className="h-14 w-14 rounded-full object-cover" /> : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-ink font-display text-lg text-gold">{initials(a.name)}</span>}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[16px] font-bold">{a.name}</p>
                  <p className="truncate text-[13px] text-mute">{a.title}</p>
                  <span className={`mt-1.5 inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ring-1 ${a.active ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-neutral-100 text-neutral-600 ring-neutral-200'}`}>{a.active ? 'Active' : 'Inactive'}</span>
                </div>
                <Toggle checked={a.active} onChange={(v) => { repo.update(a.id, { active: v, name: a.name }); toast('success', v ? 'Agent activated' : 'Agent deactivated', a.name); }} label={`Toggle ${a.name} active`} />
              </div>
              <div className="mt-4 space-y-1.5 text-[13.5px] text-ink/75">
                <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-gold-deep" />{a.phone}</p>
                <p className="flex items-center gap-2 truncate"><Mail className="h-4 w-4 text-gold-deep" />{a.email}</p>
                <p className="flex items-center gap-2"><Building2 className="h-4 w-4 text-gold-deep" />{assigned(a.id).length} assigned properties</p>
              </div>
              <div className="mt-4 flex gap-2 border-t border-ink/[.06] pt-4">
                <Button variant="outline" size="sm" onClick={() => setView(a)} icon={<Eye className="h-4 w-4" />}>Profile</Button>
                <Button variant="outline" size="sm" onClick={() => setEdit(a)} icon={<Pencil className="h-4 w-4" />}>Edit</Button>
                <button onClick={() => del(a)} className="ml-auto grid h-9 w-9 place-items-center rounded-full text-red-500 hover:bg-red-50" aria-label={`Delete ${a.name}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            </article>
          ))}
        </div>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit === 'new' ? 'Add agent' : 'Edit agent'} width="max-w-2xl">
        {edit && <AgentForm key={edit === 'new' ? 'new' : edit.id} initial={edit === 'new' ? null : edit} onDone={() => setEdit(null)} />}
      </Modal>
      <Modal open={!!view} onClose={() => setView(null)} title="Agent profile" width="max-w-2xl">
        {view && (
          <div>
            <div className="flex items-center gap-4">
              {view.photo ? <img src={view.photo} alt="" className="h-20 w-20 rounded-full object-cover" /> : <span className="grid h-20 w-20 place-items-center rounded-full bg-ink font-display text-2xl text-gold">{initials(view.name)}</span>}
              <div><p className="font-display text-2xl">{view.name}</p><p className="text-mute">{view.title} · {view.experienceYears} yrs</p></div>
            </div>
            <p className="mt-5 text-[14.5px] leading-relaxed text-ink/75">{view.bio || 'No bio yet.'}</p>
            <div className="mt-4 grid gap-2 text-[14px] sm:grid-cols-2">
              <p><span className="text-mute">Languages:</span> {view.languages.join(', ') || '—'}</p>
              <p><span className="text-mute">Specialties:</span> {view.specialties.join(', ') || '—'}</p>
              <p><span className="text-mute">Phone:</span> {view.phone}</p>
              <p><span className="text-mute">WhatsApp:</span> +{view.whatsapp}</p>
            </div>
            <h3 className="mb-3 mt-6 text-[13px] font-bold uppercase tracking-[.14em] text-mute">Assigned properties</h3>
            {assigned(view.id).length === 0 ? <p className="text-[14px] text-mute">No properties assigned.</p> : (
              <ul className="divide-y divide-ink/[.06] rounded-xl border border-ink/[.07]">
                {assigned(view.id).map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 p-3 text-[14px]">
                    <Link to={`/admin/properties/${p.id}/edit`} className="min-w-0 flex-1 truncate font-semibold hover:text-gold-deep">{p.title}</Link>
                    <span className="hidden whitespace-nowrap text-mute sm:block">{priceLabel(p)}</span>
                    <StatusBadge s={p.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
