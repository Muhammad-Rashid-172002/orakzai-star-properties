import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Activity as ActIcon, ArrowRight, Building2, CheckCircle2, Clock, Home, Inbox, KeyRound, Plus, Tag, Users } from 'lucide-react';
import { useDB, isPublic } from '@/lib/store';
import { formatCompactAED, priceLabel, timeAgo } from '@/lib/format';
import { useDocumentTitle } from '@/lib/hooks';
import { PageHeader, Panel, StatCard, StatusBadge, InquiryBadge, th, td } from '@/components/admin/AdminUI';
import { BarChart, Donut, HBars } from '@/components/admin/Charts';
import { ButtonLink } from '@/components/ui/Button';
import { Img } from '@/components/ui/Img';
import type { InquiryStatus } from '@/lib/types';

const STATUS_COLORS: Record<InquiryStatus, string> = { new: '#D4A017', contacted: '#0ea5e9', follow_up: '#8b5cf6', converted: '#10b981', closed: '#a3a3a3' };
const STATUS_NAMES: Record<InquiryStatus, string> = { new: 'New', contacted: 'Contacted', follow_up: 'Follow-up', converted: 'Converted', closed: 'Closed' };

export default function Overview() {
  useDocumentTitle('Dashboard');
  const { properties, inquiries, locations, activities, admin, agents } = useDB();

  const s = useMemo(() => {
    const active = properties.filter(isPublic);
    const days = Array.from({ length: 14 }, (_, i) => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (13 - i));
      return d;
    });
    const perDay = days.map((d) => {
      const next = new Date(d);
      next.setDate(d.getDate() + 1);
      return { label: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), value: inquiries.filter((q) => { const t = new Date(q.createdAt); return t >= d && t < next; }).length };
    });
    const byStatus = (Object.keys(STATUS_COLORS) as InquiryStatus[]).map((k) => ({ label: STATUS_NAMES[k], value: inquiries.filter((q) => q.status === k).length, color: STATUS_COLORS[k] }));
    const byLocation = locations.map((l) => ({ label: l.name, value: properties.filter((p) => p.locationId === l.id).length })).sort((a, b) => b.value - a.value);
    const sources = Object.entries(inquiries.reduce<Record<string, number>>((m, q) => ((m[q.source] = (m[q.source] || 0) + 1), m), {})).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
    const saleValue = active.filter((p) => p.listingType === 'sale').reduce((t, p) => t + p.price, 0);
    const converted = inquiries.filter((q) => q.status === 'converted').length;
    return {
      total: properties.length,
      active: active.length,
      sale: properties.filter((p) => p.listingType === 'sale').length,
      rent: properties.filter((p) => p.listingType === 'rent').length,
      inq: inquiries.length,
      pending: inquiries.filter((q) => q.status === 'new').length,
      last7: perDay.slice(7).reduce((t, d) => t + d.value, 0),
      perDay, byStatus, byLocation, sources, saleValue,
      conversion: inquiries.length ? Math.round((converted / inquiries.length) * 100) : 0,
    };
  }, [properties, inquiries, locations]);

  const recentProps = [...properties].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const recentInq = [...inquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const hour = new Date().getHours();

  return (
    <div>
      <PageHeader
        title={`Good ${hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}, ${admin.name}`}
        text="Here is what is happening across your portfolio today."
        actions={<><ButtonLink to="/admin/inquiries" variant="outline" size="sm"><Inbox className="h-4 w-4" /> Inquiries</ButtonLink><ButtonLink to="/admin/properties/new" size="sm"><Plus className="h-4 w-4" /> Add property</ButtonLink></>}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard tone="dark" label="Total properties" value={s.total} icon={<Building2 className="h-5 w-5" />} sub={`${agents.filter((a) => a.active).length} active agents`} />
        <StatCard label="Active listings" value={s.active} icon={<CheckCircle2 className="h-5 w-5" />} sub="Visible on website" />
        <StatCard label="For sale" value={s.sale} icon={<Tag className="h-5 w-5" />} sub={`${formatCompactAED(s.saleValue)} active value`} />
        <StatCard label="For rent" value={s.rent} icon={<KeyRound className="h-5 w-5" />} sub="Annual leases" />
        <StatCard label="Total inquiries" value={s.inq} icon={<Inbox className="h-5 w-5" />} sub={`${s.last7} in the last 7 days`} />
        <StatCard label="Pending inquiries" value={s.pending} icon={<Clock className="h-5 w-5" />} sub={`${s.conversion}% conversion rate`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Inquiries — last 14 days" action={<span className="text-[12.5px] text-mute">{s.perDay.reduce((t, d) => t + d.value, 0)} total</span>}>
          <BarChart data={s.perDay} height={240} />
        </Panel>
        <Panel title="Inquiry pipeline">
          <Donut data={s.byStatus} />
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="Listings by location"><HBars data={s.byLocation} /></Panel>
        <Panel title="Inquiry sources"><HBars data={s.sources} /></Panel>
        <Panel title="Recent activity" pad={false}>
          <ul className="max-h-[300px] divide-y divide-ink/[.05] overflow-y-auto" data-activity>
            {activities.slice(0, 12).map((a) => (
              <li key={a.id} className="flex gap-3 px-5 py-3">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold/12 text-gold-deep">
                  {a.kind === 'property' ? <Home className="h-4 w-4" /> : a.kind === 'inquiry' ? <Inbox className="h-4 w-4" /> : a.kind === 'agent' ? <Users className="h-4 w-4" /> : <ActIcon className="h-4 w-4" />}
                </span>
                <div className="min-w-0"><p className="text-[13.5px] text-ink">{a.message}</p><p className="text-[12px] text-mute">{timeAgo(a.at)}</p></div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Recent property listings" pad={false} action={<Link to="/admin/properties" className="flex items-center gap-1 text-[13px] font-semibold text-gold-deep">View all <ArrowRight className="h-4 w-4" /></Link>}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px]">
              <thead className="bg-pearl/60"><tr><th className={th}>Property</th><th className={th}>Price</th><th className={th}>Status</th></tr></thead>
              <tbody className="divide-y divide-ink/[.05]">
                {recentProps.map((p) => (
                  <tr key={p.id} className="hover:bg-pearl/40">
                    <td className={td}>
                      <Link to={`/admin/properties/${p.id}/edit`} className="flex items-center gap-3">
                        <Img src={p.images[0] ?? ''} alt="" width={160} sizes="56px" wrapperClass="h-11 w-14 shrink-0 rounded-lg" />
                        <span className="min-w-0"><span className="line-clamp-1 font-semibold">{p.title}</span><span className="text-[12px] text-mute">{p.reference} · {timeAgo(p.createdAt)}</span></span>
                      </Link>
                    </td>
                    <td className={`${td} whitespace-nowrap`}>{priceLabel(p)}</td>
                    <td className={td}><StatusBadge s={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Latest inquiries" pad={false} action={<Link to="/admin/inquiries" className="flex items-center gap-1 text-[13px] font-semibold text-gold-deep">View all <ArrowRight className="h-4 w-4" /></Link>}>
          <ul className="divide-y divide-ink/[.05]">
            {recentInq.map((q) => (
              <li key={q.id}>
                <Link to={`/admin/inquiries?open=${q.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-pearl/40">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-[13px] font-bold text-gold">{q.name[0]}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-semibold">{q.name}</span><span className="block truncate text-[12.5px] text-mute">{q.source} · {timeAgo(q.createdAt)}</span></span>
                  <InquiryBadge s={q.status} />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
