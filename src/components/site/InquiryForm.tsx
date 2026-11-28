import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Form';
import { useFeedback } from '@/components/ui/Feedback';
import { inquiries, useDB, type InquiryInput } from '@/lib/store';
import { isEmail, isPhone } from '@/lib/format';
import type { InquiryType } from '@/lib/types';

type Props = {
  type: InquiryType;
  propertyId?: string | null;
  source: string;
  dark?: boolean;
  defaultMessage?: string;
  submitLabel?: string;
  withDate?: boolean;
  withSell?: boolean;
  idPrefix?: string;
};

type Values = { name: string; email: string; phone: string; message: string; date: string; sLocation: string; sType: string; sBeds: string; sPrice: string; consent: boolean };

export function InquiryForm({ type, propertyId = null, source, dark, defaultMessage = '', submitLabel = 'Send inquiry', withDate, withSell, idPrefix = 'iq' }: Props) {
  const { locations, categories } = useDB();
  const { toast } = useFeedback();
  const blank: Values = { name: '', email: '', phone: '', message: defaultMessage, date: '', sLocation: '', sType: '', sBeds: '', sPrice: '', consent: false };
  const [v, setV] = useState<Values>(blank);
  const [err, setErr] = useState<Partial<Record<keyof Values, string>>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k: keyof Values) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }));
  const today = new Date().toISOString().slice(0, 10);

  const validate = () => {
    const e: typeof err = {};
    if (v.name.trim().length < 2) e.name = 'Please enter your full name.';
    if (!isEmail(v.email)) e.email = 'Please enter a valid email address.';
    if (!isPhone(v.phone)) e.phone = 'Please enter a valid phone number.';
    if (withDate && !v.date) e.date = 'Please choose a preferred date.';
    if (withDate && v.date && v.date < today) e.date = 'Please choose a future date.';
    if (withSell) {
      if (!v.sLocation) e.sLocation = 'Select the community.';
      if (!v.sType) e.sType = 'Select the property type.';
    }
    if (!withSell && v.message.trim().length < 5) e.message = 'Please add a short message.';
    if (!v.consent) e.consent = 'Please agree so we can contact you.';
    setErr(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast('error', 'Please check the form', 'Some fields need your attention.');
      return;
    }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 650)); // simulated network latency for the demo
    const payload: InquiryInput = {
      type, propertyId, source,
      name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim(),
      message: v.message.trim() || (withSell ? 'Requesting a property valuation.' : ''),
      preferredDate: withDate ? v.date : null,
      sellDetails: withSell ? { location: v.sLocation, propertyType: v.sType, bedrooms: v.sBeds, expectedPrice: v.sPrice } : undefined,
    };
    try {
      inquiries.create(payload);
      setDone(true);
      setV(blank);
      toast('success', 'Inquiry received', 'An advisor will contact you shortly.');
    } catch (ex) {
      toast('error', 'Could not send', (ex as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (done)
    return (
      <div className={`flex flex-col items-center rounded-2xl p-8 text-center ${dark ? 'bg-white/5 text-white' : 'bg-pearl'}`} role="status" data-inquiry-success>
        <CheckCircle2 className="h-12 w-12 text-gold" strokeWidth={1.4} />
        <h3 className="mt-4 font-display text-2xl">Thank you</h3>
        <p className={`mt-2 max-w-sm text-[15px] ${dark ? 'text-pearl/70' : 'text-ink/65'}`}>Your request has been received. A property advisor will be in touch within one business day.</p>
        <Button variant={dark ? 'outlineLight' : 'outline'} className="mt-6" onClick={() => setDone(false)}>Send another request</Button>
      </div>
    );

  const id = (k: string) => `${idPrefix}-${k}`;
  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2" data-inquiry-form={type}>
      <Field label="Full name" required error={err.name} dark={dark} htmlFor={id('name')} className="sm:col-span-2">
        <Input id={id('name')} dark={dark} invalid={!!err.name} value={v.name} onChange={set('name')} autoComplete="name" placeholder="Your name" />
      </Field>
      <Field label="Email" required error={err.email} dark={dark} htmlFor={id('email')}>
        <Input id={id('email')} type="email" dark={dark} invalid={!!err.email} value={v.email} onChange={set('email')} autoComplete="email" placeholder="you@email.com" />
      </Field>
      <Field label="Phone / WhatsApp" required error={err.phone} dark={dark} htmlFor={id('phone')}>
        <Input id={id('phone')} type="tel" dark={dark} invalid={!!err.phone} value={v.phone} onChange={set('phone')} autoComplete="tel" placeholder="+971 50 000 0000" />
      </Field>
      {withDate && (
        <Field label="Preferred viewing date" required error={err.date} dark={dark} htmlFor={id('date')} className="sm:col-span-2">
          <Input id={id('date')} type="date" min={today} dark={dark} invalid={!!err.date} value={v.date} onChange={set('date')} />
        </Field>
      )}
      {withSell && (
        <>
          <Field label="Community" required error={err.sLocation} htmlFor={id('sloc')}>
            <Select id={id('sloc')} invalid={!!err.sLocation} value={v.sLocation} onChange={set('sLocation')}>
              <option value="">Select community</option>
              {locations.map((l) => <option key={l.id}>{l.name}</option>)}
              <option>Other</option>
            </Select>
          </Field>
          <Field label="Property type" required error={err.sType} htmlFor={id('stype')}>
            <Select id={id('stype')} invalid={!!err.sType} value={v.sType} onChange={set('sType')}>
              <option value="">Select type</option>
              {categories.map((c) => <option key={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Bedrooms" htmlFor={id('sbeds')}>
            <Select id={id('sbeds')} value={v.sBeds} onChange={set('sBeds')}>
              <option value="">Select</option>
              {['Studio', '1', '2', '3', '4', '5', '6+', 'N/A (commercial)'].map((b) => <option key={b}>{b}</option>)}
            </Select>
          </Field>
          <Field label="Expected price (AED)" htmlFor={id('sprice')}>
            <Input id={id('sprice')} value={v.sPrice} onChange={set('sPrice')} placeholder="e.g. 2,500,000" inputMode="numeric" />
          </Field>
        </>
      )}
      <Field label={withSell ? 'Anything else we should know?' : 'Message'} required={!withSell} error={err.message} dark={dark} htmlFor={id('msg')} className="sm:col-span-2">
        <Textarea id={id('msg')} dark={dark} invalid={!!err.message} value={v.message} onChange={set('message')} placeholder="Tell us what you are looking for" />
      </Field>
      <div className="sm:col-span-2">
        <label className={`flex cursor-pointer items-start gap-3 text-[13.5px] ${dark ? 'text-pearl/70' : 'text-ink/70'}`}>
          <input type="checkbox" checked={v.consent} onChange={(e) => setV((s) => ({ ...s, consent: e.target.checked }))} className="mt-0.5 h-5 w-5 shrink-0 accent-[#B8860B]" id={id('consent')} />
          I agree to be contacted about my inquiry and accept the privacy policy.
        </label>
        {err.consent && <p className="mt-1.5 text-[12.5px] font-medium text-red-600">{err.consent}</p>}
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" loading={busy} icon={<Send className="h-4 w-4" />} className="w-full sm:w-auto">{submitLabel}</Button>
      </div>
    </form>
  );
}
