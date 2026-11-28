import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, ExternalLink, Inbox, Mail, MessageCircle, Phone, Search, StickyNote, Trash2 } from 'lucide-react';
import { inquiries as repo, useDB } from '@/lib/store';
import { formatDate, formatDateTime, INQUIRY_LABEL, priceLabel, telLink, timeAgo, waLink } from '@/lib/format';
import { useDocumentTitle } from '@/lib/hooks';
import { InquiryBadge, PageHeader, Panel, th, td } from '@/components/admin/AdminUI';
import { Button, btnClass } from '@/components/ui/Button';
import { EmptyState, Modal, useFeedback } from '@/components/ui/Feedback';
import { Input, Select, Textarea } from '@/components/ui/Form';
import { Img } from '@/components/ui/Img';
import type { Inquiry, InquiryStatus } from '@/lib/types';

const STATUSES = Object.keys(INQUIRY_LABEL) as InquiryStatus[];
const TYPE_LABEL: Record<Inquiry['type'], string> = { viewing: 'Viewing', property: 'Property', general: 'General', sell: 'Valuation' };

function Detail({ q, onClose }: { q: Inquiry; onClose: () => void }) {
  const { properties, company } = useDB();
  const { toast, confirm } = useFeedback();
  const [note, setNote] = useState('');
  const prop = properties.find((p) => p.id === q.propertyId);
  const addNote = () => {
    if (note.trim().length < 2) return toast('error', 'Write a note first');
    repo.addNote(q.id, note.trim());
    setNote('');
    toast('success', 'Note added');
  };
  const del = async () => {
    if (await confirm({ title: 'Delete inquiry?', message: `The inquiry from ${q.name} and its notes will be permanently deleted.`, confirmLabel: 'Delete', danger: true })) {
      repo.remove(q.id);
      toast('success', 'Inquiry deleted');
      onClose();
    }
  };
  return (
    <div className="space-y-6" data-inquiry-detail>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-ink font-display text-lg text-gold">{q.name[0]}</span>
          <div><p className="text-[17px] font-bold">{q.name}</p><p className="text-[13px] text-mute">{TYPE_LABEL[q.type]} inquiry · {formatDateTime(q.createdAt)}</p></div>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="iq-status" className="text-[13px] font-semibold text-mute">Status</label>
          <Select id="iq-status" className="!h-10 !w-auto" value={q.status} onChange={(e) => { repo.setStatus(q.id, e.target.value as InquiryStatus); toast('success', 'Status updated', INQUIRY_LABEL[e.target.value as InquiryStatus]); }}>
            {STATUSES.map((s) => <option key={s} value={s}>{INQUIRY_LABEL[s]}</option>)}
          </Select>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <a href={`mailto:${q.email}`} className="flex items-center gap-3 rounded-xl bg-pearl p-3 text-[14px] hover:ring-1 hover:ring-gold/40"><Mail className="h-4 w-4 text-gold-deep" /><span className="truncate">{q.email}</span></a>
        <a href={telLink(q.phone)} className="flex items-center gap-3 rounded-xl bg-pearl p-3 text-[14px] hover:ring-1 hover:ring-gold/40"><Phone className="h-4 w-4 text-gold-deep" />{q.phone}</a>
        {q.preferredDate && <p className="flex items-center gap-3 rounded-xl bg-pearl p-3 text-[14px]"><CalendarDays className="h-4 w-4 text-gold-deep" />Preferred viewing: {formatDate(q.preferredDate)}</p>}
        <p className="flex items-center gap-3 rounded-xl bg-pearl p-3 text-[14px]"><Inbox className="h-4 w-4 text-gold-deep" />{q.source}</p>
      </div>
      <div>
        <p className="mb-2 text-[12px] font-bold uppercase tracking-[.14em] text-mute">Message</p>
        <p className="whitespace-pre-line rounded-xl border border-ink/[.07] p-4 text-[14.5px] leading-relaxed">{q.message || '—'}</p>
      </div>
      {q.sellDetails && (
        <div>
          <p className="mb-2 text-[12px] font-bold uppercase tracking-[.14em] text-mute">Property to sell</p>
          <div className="grid grid-cols-2 gap-2 text-[14px] sm:grid-cols-4">
            {Object.entries({ Community: q.sellDetails.location, Type: q.sellDetails.propertyType, Bedrooms: q.sellDetails.bedrooms || '—', 'Expected price': q.sellDetails.expectedPrice || '—' }).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-pearl p-3"><p className="text-[11.5px] text-mute">{k}</p><p className="font-semibold">{v}</p></div>
            ))}
          </div>
        </div>
      )}
      <div>
        <p className="mb-2 text-[12px] font-bold uppercase tracking-[.14em] text-mute">Related property</p>
        {prop ? (
          <div className="flex items-center gap-3 rounded-xl border border-ink/[.07] p-3">
            <Img src={prop.images[0] ?? ''} alt="" width={200} sizes="80px" wrapperClass="h-14 w-20 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1"><p className="line-clamp-1 font-semibold">{prop.title}</p><p className="text-[12.5px] text-mute">{prop.reference} · {priceLabel(prop)}</p></div>
            <Link to={`/properties/${prop.id}`} target="_blank" className="grid h-9 w-9 place-items-center rounded-lg hover:bg-pearl" aria-label="Open property on website"><ExternalLink className="h-4 w-4" /></Link>
            <Link to={`/admin/properties/${prop.id}/edit`} className="text-[13px] font-semibold text-gold-deep">Edit</Link>
          </div>
        ) : <p className="text-[14px] text-mute">{q.propertyId ? 'The related property was deleted.' : 'General inquiry — no specific property.'}</p>}
      </div>
      <div>
        <p className="mb-2 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[.14em] text-mute"><StickyNote className="h-3.5 w-3.5" />Internal notes ({q.notes.length})</p>
        <ul className="space-y-2">
          {q.notes.map((n) => (
            <li key={n.id} className="group flex gap-3 rounded-xl bg-gold/[.07] p-3 text-[14px]">
              <div className="flex-1"><p>{n.text}</p><p className="mt-1 text-[12px] text-mute">{formatDateTime(n.createdAt)}</p></div>
              <button onClick={() => repo.removeNote(q.id, n.id)} className="self-start text-ink/30 hover:text-red-600" aria-label="Delete note"><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <Textarea aria-label="New note" className="!min-h-[64px] flex-1" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add an internal note (not visible to the client)" data-note-input />
          <Button onClick={addNote} className="sm:self-end" data-add-note>Add note</Button>
        </div>
      </div>
      <div className="flex flex-wrap justify-between gap-2 border-t border-ink/[.07] pt-5">
        <div className="flex flex-wrap gap-2">
          <a href={waLink(q.phone, `Hello ${q.name}, this is ${company.name} following up on your inquiry${prop ? ` about ${prop.title}` : ''}.`)} target="_blank" rel="noreferrer" className={btnClass('gold', 'sm')}><MessageCircle className="h-4 w-4" /> WhatsApp</a>
          <a href={`mailto:${q.email}?subject=${encodeURIComponent(`Your inquiry with ${company.name}`)}`} className={btnClass('outline', 'sm')}><Mail className="h-4 w-4" /> Email</a>
        </div>
        <Button variant="danger" size="sm" onClick={del} icon={<Trash2 className="h-4 w-4" />} data-delete-inquiry>Delete</Button>
      </div>
    </div>
  );
}

export default function Inquiries() {
  useDocumentTitle('Inquiries');
  const { inquiries, properties } = useDB();
  const [sp, setSp] = useSearchParams();
  const get = (k: string) => sp.get(k) ?? '';
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v); else n.delete(k);
    setSp(n, { replace: true });
  };
  const openId = get('open');
  const open = inquiries.find((q) => q.id === openId);
  const propTitle = (id: string | null) => properties.find((p) => p.id === id)?.title;

  const rows = useMemo(() => {
    const q = get('q').toLowerCase();
    return [...inquiries]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((i) =>
        (!get('status') || i.status === get('status')) &&
        (!get('type') || i.type === get('type')) &&
        (!q || [i.name, i.email, i.phone, i.message, propTitle(i.propertyId) ?? ''].some((s) => s.toLowerCase().includes(q))),
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inquiries, sp, properties]);

  return (
    <div>
      <PageHeader title="Inquiries" text="Every website form submission lands here." />
      <div className="scrollbar-none mb-4 flex gap-2 overflow-x-auto" role="tablist" aria-label="Filter by status">
        {[['', 'All', inquiries.length] as const, ...STATUSES.map((s) => [s, INQUIRY_LABEL[s], inquiries.filter((i) => i.status === s).length] as const)].map(([k, l, c]) => (
          <button key={k} role="tab" aria-selected={get('status') === k} onClick={() => set('status', k)} className={`flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold transition ${get('status') === k ? 'bg-ink text-gold' : 'bg-white text-ink/70 hover:text-ink'}`}>
            {l}<span className={`rounded-full px-2 text-[11.5px] ${get('status') === k ? 'bg-gold text-ink' : 'bg-pearl'}`}>{c}</span>
          </button>
        ))}
      </div>
      <Panel pad={false}>
        <div className="grid gap-3 border-b border-ink/[.06] p-4 sm:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
            <Input aria-label="Search inquiries" className="!h-11 pl-11" placeholder="Search name, email, phone, message or property" value={get('q')} onChange={(e) => set('q', e.target.value)} data-inquiry-search />
          </div>
          <Select aria-label="Filter by type" className="!h-11" value={get('type')} onChange={(e) => set('type', e.target.value)}>
            <option value="">All types</option>
            {Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </div>
        {rows.length === 0 ? (
          <div className="p-6"><EmptyState icon={<Inbox className="h-6 w-6" />} title="No inquiries found" text="Try another status or search term." /></div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[860px]" data-inquiry-table>
                <thead className="bg-pearl/60"><tr><th className={th}>Customer</th><th className={th}>Type</th><th className={th}>Property</th><th className={th}>Received</th><th className={th}>Status</th><th className={`${th} text-right`}>Notes</th></tr></thead>
                <tbody className="divide-y divide-ink/[.05]">
                  {rows.map((q) => (
                    <tr key={q.id} onClick={() => set('open', q.id)} className="cursor-pointer hover:bg-pearl/50" data-inquiry-row={q.id}>
                      <td className={td}><p className="font-semibold">{q.name}</p><p className="text-[12.5px] text-mute">{q.email} · {q.phone}</p></td>
                      <td className={td}><span className="rounded-full bg-pearl px-2.5 py-1 text-[12px] font-semibold">{TYPE_LABEL[q.type]}</span></td>
                      <td className={`${td} max-w-[260px]`}><span className="line-clamp-1">{propTitle(q.propertyId) ?? <span className="text-mute">—</span>}</span></td>
                      <td className={`${td} whitespace-nowrap`}>{timeAgo(q.createdAt)}</td>
                      <td className={td}><InquiryBadge s={q.status} /></td>
                      <td className={`${td} text-right text-mute`}>{q.notes.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-ink/[.06] md:hidden">
              {rows.map((q) => (
                <li key={q.id}>
                  <button onClick={() => set('open', q.id)} className="flex w-full items-start gap-3 p-4 text-left">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-[13px] font-bold text-gold">{q.name[0]}</span>
                    <span className="min-w-0 flex-1"><span className="block font-semibold">{q.name}</span><span className="block truncate text-[12.5px] text-mute">{TYPE_LABEL[q.type]} · {propTitle(q.propertyId) ?? q.source}</span><span className="text-[12px] text-mute">{timeAgo(q.createdAt)}</span></span>
                    <InquiryBadge s={q.status} />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </Panel>
      <Modal open={!!open} onClose={() => set('open', '')} title="Inquiry details" width="max-w-2xl">
        {open && <Detail q={open} onClose={() => set('open', '')} />}
      </Modal>
    </div>
  );
}
