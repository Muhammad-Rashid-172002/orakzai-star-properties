import { useState } from 'react';

/** Lightweight SVG charts — no charting dependency needed. */
export function BarChart({ data, height = 220 }: { data: { label: string; value: number }[]; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const ticks = [0, Math.ceil(max / 2), max];
  return (
    <div className="relative" style={{ height }} role="img" aria-label={`Bar chart: ${data.map((d) => `${d.label} ${d.value}`).join(', ')}`}>
      <div className="absolute inset-0 bottom-6 left-7 flex flex-col justify-between">
        {[...ticks].reverse().map((t) => (
          <div key={t} className="relative border-t border-dashed border-ink/10"><span className="absolute -left-7 -top-2 w-6 text-right text-[10.5px] text-mute">{t}</span></div>
        ))}
      </div>
      <div className="absolute inset-0 bottom-6 left-7 flex items-end gap-[3px] sm:gap-1.5">
        {data.map((d, i) => (
          <div key={i} className="relative flex h-full flex-1 items-end" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <div className={`w-full rounded-t-[4px] transition-all duration-700 ${hover === i ? 'bg-gold' : 'bg-gradient-to-t from-gold-deep to-gold-soft'}`} style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 3 : 0 }} />
            {hover === i && <div className="absolute -top-9 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1 text-[11.5px] font-semibold text-white shadow">{d.label}: {d.value}</div>}
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-0 left-7 flex gap-[3px] sm:gap-1.5">
        {data.map((d, i) => <span key={i} className="flex-1 truncate text-center text-[10px] text-mute">{i % Math.ceil(data.length / 7) === 0 ? d.label : ''}</span>)}
      </div>
    </div>
  );
}

export function Donut({ data, size = 170 }: { data: { label: string; value: number; color: string }[]; size?: number }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = 42, c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <svg viewBox="0 0 100 100" width={size} height={size} className="shrink-0 -rotate-90" role="img" aria-label="Distribution chart">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#f0ede4" strokeWidth="12" />
        {data.map((d) => {
          const len = (d.value / total) * c;
          const el = <circle key={d.label} cx="50" cy="50" r={r} fill="none" stroke={d.color} strokeWidth="12" strokeDasharray={`${Math.max(0, len - 1)} ${c}`} strokeDashoffset={-acc} />;
          acc += len;
          return el;
        })}
        <text x="50" y="50" textAnchor="middle" dominantBaseline="central" className="rotate-90 fill-ink font-display" style={{ transformOrigin: '50px 50px', fontSize: 18 }}>{total}</text>
      </svg>
      <ul className="w-full space-y-2">
        {data.map((d) => (
          <li key={d.label} className="flex items-center justify-between gap-3 text-[13.5px]">
            <span className="flex items-center gap-2 text-ink/75"><span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />{d.label}</span>
            <span className="font-semibold tabular-nums text-ink">{d.value} <span className="font-normal text-mute">({Math.round((d.value / total) * 100)}%)</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HBars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label}>
          <div className="mb-1 flex justify-between text-[13px]"><span className="text-ink/75">{d.label}</span><span className="font-semibold tabular-nums">{d.value}</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-pearl-2"><div className="h-full rounded-full bg-gradient-to-r from-gold-deep to-gold transition-all duration-700" style={{ width: `${(d.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
