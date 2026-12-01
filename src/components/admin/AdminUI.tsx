import type { ReactNode } from 'react';
import type { InquiryStatus, PropertyStatus } from '@/lib/types';
import { INQUIRY_LABEL, INQUIRY_TONE, STATUS_LABEL } from '@/lib/format';

export function PageHeader({ title, text, actions }: { title: string; text?: string; actions?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-[28px] leading-tight text-ink sm:text-[32px]">{title}</h1>
        {text && <p className="mt-1 text-[14.5px] text-mute">{text}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className = '', pad = true }: { title?: string; action?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={`rounded-2xl bg-white shadow-card ring-1 ring-ink/[.04] ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-ink/[.06] px-5 py-4">
          <h2 className="text-[15px] font-bold text-ink">{title}</h2>
          {action}
        </div>
      )}
      <div className={pad ? 'p-5' : ''}>{children}</div>
    </section>
  );
}

export function StatCard({ label, value, icon, sub, tone = 'light' }: { label: string; value: ReactNode; icon: ReactNode; sub?: string; tone?: 'light' | 'dark' }) {
  const dark = tone === 'dark';
  return (
    <div className={`relative overflow-hidden rounded-2xl p-5 shadow-card ring-1 ${dark ? 'bg-ink text-white ring-gold/20' : 'bg-white ring-ink/[.04]'}`} data-stat={label}>
      {dark && <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold/20 blur-2xl" />}
      <div className="relative flex items-start justify-between">
        <p className={`text-[12.5px] font-semibold uppercase tracking-[.14em] ${dark ? 'text-pearl/60' : 'text-mute'}`}>{label}</p>
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${dark ? 'bg-gold text-ink' : 'bg-gold/12 text-gold-deep'}`}>{icon}</span>
      </div>
      <p className="relative mt-3 font-display text-[34px] leading-none">{value}</p>
      {sub && <p className={`relative mt-2 text-[12.5px] ${dark ? 'text-pearl/55' : 'text-mute'}`}>{sub}</p>}
    </div>
  );
}

export function InquiryBadge({ s }: { s: InquiryStatus }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11.5px] font-bold ring-1 ${INQUIRY_TONE[s]}`}>{INQUIRY_LABEL[s]}</span>;
}
const PS: Record<PropertyStatus, string> = {
  available: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  under_offer: 'bg-amber-50 text-amber-800 ring-amber-200',
  sold: 'bg-neutral-900 text-gold ring-neutral-900',
  rented: 'bg-sky-50 text-sky-800 ring-sky-200',
  draft: 'bg-neutral-100 text-neutral-600 ring-neutral-200',
};
export function StatusBadge({ s }: { s: PropertyStatus }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-bold ring-1 ${PS[s]}`}>{STATUS_LABEL[s]}</span>;
}

export const th = 'px-4 py-3 text-left text-[11.5px] font-bold uppercase tracking-[.12em] text-mute whitespace-nowrap';
export const td = 'px-4 py-3.5 align-middle text-[14px] text-ink/85';
