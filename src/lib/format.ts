import type { InquiryStatus, Property, PropertyStatus } from './types';

const aed = new Intl.NumberFormat('en-AE', { maximumFractionDigits: 0 });
export const formatAED = (n: number) => `AED ${aed.format(n)}`;
export const formatCompactAED = (n: number) =>
  n >= 1_000_000 ? `AED ${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 2).replace(/\.?0+$/, '')}M` : n >= 1000 ? `AED ${Math.round(n / 1000)}K` : `AED ${n}`;
export const priceLabel = (p: Pick<Property, 'price' | 'listingType'>) => formatAED(p.price) + (p.listingType === 'rent' ? ' / year' : '');
export const num = (n: number) => aed.format(n);
export const bedsLabel = (b: number) => (b === 0 ? 'Studio' : `${b} Bed${b > 1 ? 's' : ''}`);

export const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export function timeAgo(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  const d = Math.floor(s / 86400);
  return d === 1 ? 'yesterday' : `${d} days ago`;
}

export const STATUS_LABEL: Record<PropertyStatus, string> = {
  active: 'Active', under_offer: 'Under offer', sold: 'Sold', rented: 'Rented', draft: 'Draft',
};
export const INQUIRY_LABEL: Record<InquiryStatus, string> = {
  new: 'New', contacted: 'Contacted', follow_up: 'Follow-up', converted: 'Converted', closed: 'Closed',
};
export const INQUIRY_TONE: Record<InquiryStatus, string> = {
  new: 'bg-gold/15 text-[#7a5a06] ring-gold/40',
  contacted: 'bg-sky-50 text-sky-800 ring-sky-200',
  follow_up: 'bg-violet-50 text-violet-800 ring-violet-200',
  converted: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  closed: 'bg-neutral-100 text-neutral-600 ring-neutral-200',
};

export function waLink(number: string, text: string) {
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
}
export const telLink = (n: string) => `tel:${n.replace(/[^\d+]/g, '')}`;
export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const isPhone = (v: string) => v.replace(/[^\d]/g, '').length >= 7;
