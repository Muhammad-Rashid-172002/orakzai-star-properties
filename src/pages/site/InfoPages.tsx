import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Award, Building2, Camera, ClipboardCheck, Clock, Compass, FileSignature, Gem, Globe2, Handshake, HeartHandshake,
  KeyRound, Languages, LineChart, Mail, MapPin, MessageCircle, Phone, Search, ShieldCheck, Sparkles, Target, Wrench,
} from 'lucide-react';
import { useDB, isPublic } from '@/lib/store';
import { initials, telLink, waLink } from '@/lib/format';
import { IMG } from '@/lib/images';
import { useReveal } from '@/lib/motion';
import { useDocumentTitle } from '@/lib/hooks';
import { PageHero, SectionHeading } from '@/components/site/Section';
import { InquiryForm } from '@/components/site/InquiryForm';
import { Img } from '@/components/ui/Img';
import { ButtonLink, btnClass } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';
import { SplitText } from '@/components/site/SplitText';

function usePage(title: string, deps: unknown[] = []) {
  useDocumentTitle(title);
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref, deps);
  return ref;
}

/* ================= ABOUT ================= */
export function About() {
  const { company, content, properties, agents, locations } = useDB();
  const ref = usePage('About us');
  const values = [
    { icon: ShieldCheck, title: 'Integrity', text: 'Honest advice, even when it means recommending you wait.' },
    { icon: Target, title: 'Precision', text: 'Data-led pricing, careful due diligence and attention to every clause.' },
    { icon: HeartHandshake, title: 'Discretion', text: 'Private, respectful service for clients who value confidentiality.' },
    { icon: Sparkles, title: 'Excellence', text: 'A premium experience from the first call to handing over the keys.' },
  ];
  return (
    <div ref={ref}>
      <PageHero eyebrow="About us" title="Guiding you to exceptional addresses in Dubai" text={company.tagline} image={IMG.downtownDusk} />
      <section className="bg-pearl py-24">
        <div className="container-site grid items-center gap-14 lg:grid-cols-2">
          <div>
            <p className="eyebrow" data-reveal="fade">Our story</p>
            <SplitText text={content.introTitle} className="h-display mt-4 text-[34px] sm:text-[44px]" />
            <p className="mt-6 text-[16.5px] leading-[1.85] text-ink/70" data-reveal="up">{content.introText}</p>
            <p className="mt-4 text-[16.5px] leading-[1.85] text-ink/70" data-reveal="up">Our name carries a simple promise: to be the guiding star for every client — whether you are buying a first apartment, relocating a family, or building an investment portfolio across Dubai's prime communities.</p>
            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-ink/10 pt-8" data-reveal="up">
              {[[properties.filter(isPublic).length, 'Active listings'], [locations.length, 'Communities'], [agents.filter((a) => a.active).length, 'Advisors']].map(([v, l]) => (
                <div key={l as string}><p className="font-display text-[40px] leading-none text-ink" data-count={v}>{v}</p><p className="mt-2 text-[12.5px] font-semibold uppercase tracking-[.16em] text-mute">{l}</p></div>
              ))}
            </div>
          </div>
          <div className="relative" data-reveal="right">
            <Img src={IMG.marinaBoats} alt="Yachts berthed in Dubai Marina" width={1200} sizes="(max-width:1024px) 100vw, 50vw" wrapperClass="aspect-[4/5] rounded-[28px] shadow-lux" />
            <div className="absolute -bottom-8 -left-6 hidden h-48 w-48 overflow-hidden rounded-3xl border-4 border-pearl shadow-lux sm:block">
              <Img src={IMG.burjKhalifaTwilight} alt="Downtown Dubai skyscrapers at twilight" width={400} sizes="192px" wrapperClass="h-full w-full" />
            </div>
          </div>
        </div>
      </section>
      <section className="bg-ink py-24 text-white">
        <div className="container-site">
          <SectionHeading dark align="center" eyebrow="Our values" title="What guides every recommendation" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, k) => (
              <div key={v.title} className="rounded-2xl border border-white/10 p-8 transition hover:border-gold/50" data-reveal="up" data-delay={String(k * 0.1)}>
                <v.icon className="h-8 w-8 text-gold" strokeWidth={1.3} />
                <h3 className="mt-6 font-display text-[22px]">{v.title}</h3>
                <p className="mt-3 text-[14.5px] text-pearl/60">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-white py-24">
        <div className="container-site grid gap-12 lg:grid-cols-2">
          <div data-reveal="up">
            <Compass className="h-9 w-9 text-gold-deep" strokeWidth={1.3} />
            <h3 className="mt-5 font-display text-[30px]">Our mission</h3>
            <p className="mt-4 text-[16px] leading-relaxed text-ink/70">To make buying, selling and leasing property in Dubai clear, confident and rewarding — through expert advice, curated listings and genuinely attentive service.</p>
          </div>
          <div data-reveal="up" data-delay="0.15">
            <Globe2 className="h-9 w-9 text-gold-deep" strokeWidth={1.3} />
            <h3 className="mt-5 font-display text-[30px]">Our vision</h3>
            <p className="mt-4 text-[16px] leading-relaxed text-ink/70">To be recognised as one of Dubai's most trusted boutique real estate brands for local and international clients alike.</p>
          </div>
        </div>
        <div className="container-site mt-16 text-center"><ButtonLink to="/contact" size="lg">Work with us <ArrowRight className="h-4 w-4" /></ButtonLink></div>
      </section>
    </div>
  );
}

/* ================= SERVICES ================= */
const SERVICE_DETAIL = [
  { icon: KeyRound, title: 'Residential sales', text: 'From shortlisting to transfer at the Dubai Land Department, we represent buyers with clear advice on pricing, fees and timelines.', points: ['Private shortlists & viewings', 'Price negotiation', 'Mortgage introductions', 'Transfer support'] },
  { icon: Building2, title: 'Leasing & tenancy', text: 'We match tenants and landlords quickly and handle every step of the tenancy professionally.', points: ['Tenant screening', 'Tenancy contracts', 'Ejari registration', 'Renewals'] },
  { icon: LineChart, title: 'Investment advisory', text: 'Independent guidance for investors building or growing a Dubai property portfolio.', points: ['Yield & ROI analysis', 'Off-plan due diligence', 'Payment plan review', 'Exit strategy'] },
  { icon: Gem, title: 'Luxury & off-market', text: 'Discreet access to signature properties that are never publicly advertised.', points: ['Private sales', 'Confidential viewings', 'Concierge service', 'Relocation support'] },
  { icon: Camera, title: 'Seller marketing', text: 'A premium marketing plan that presents your property at its best and reaches qualified buyers.', points: ['Market valuation', 'Professional photography', 'Portal & social exposure', 'Buyer qualification'] },
  { icon: Wrench, title: 'Property management', text: 'Hands-off ownership for landlords, with transparent reporting.', points: ['Rent collection', 'Maintenance coordination', 'Inspections', 'Owner statements'] },
];
export function Services() {
  const ref = usePage('Our services');
  const steps = [
    { icon: MessageCircle, t: 'Consultation', d: 'We listen to your goals, budget and timeline.' },
    { icon: Search, t: 'Curated shortlist', d: 'Hand-picked options, including off-market.' },
    { icon: ClipboardCheck, t: 'Viewings & advice', d: 'Private viewings with honest comparisons.' },
    { icon: FileSignature, t: 'Negotiation & paperwork', d: 'We secure terms and manage documentation.' },
    { icon: Handshake, t: 'Keys & beyond', d: 'Handover, move-in and after-care support.' },
  ];
  return (
    <div ref={ref}>
      <PageHero eyebrow="Our services" title="Complete real estate services, delivered with care" text="Whatever your next move in Dubai, one dedicated team handles it end to end." image={IMG.towerFacade} />
      <section className="bg-pearl py-24">
        <div className="container-site grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICE_DETAIL.map((s, k) => (
            <div key={s.title} className="card-lux flex flex-col p-8 transition hover:-translate-y-1" data-reveal="up" data-delay={String((k % 3) * 0.1)}>
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-ink text-gold"><s.icon className="h-6 w-6" strokeWidth={1.4} /></div>
              <h2 className="mt-6 font-display text-[24px]">{s.title}</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ink/65">{s.text}</p>
              <ul className="mt-6 space-y-2 border-t border-ink/[.07] pt-5">
                {s.points.map((p) => <li key={p} className="flex items-center gap-3 text-[14.5px] text-ink/80"><span className="h-px w-4 bg-gold" />{p}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-ink py-24 text-white">
        <div className="container-site">
          <SectionHeading dark align="center" eyebrow="How we work" title="A clear path from first call to keys" />
          <div className="relative grid gap-8 md:grid-cols-5">
            <div className="gold-rule absolute left-0 right-0 top-7 hidden md:block" data-line />
            {steps.map((s, k) => (
              <div key={s.t} className="relative text-center" data-reveal="up" data-delay={String(k * 0.12)}>
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-gold/50 bg-ink text-gold"><s.icon className="h-6 w-6" strokeWidth={1.4} /></div>
                <p className="mt-5 text-[12px] font-bold uppercase tracking-[.2em] text-gold">Step {k + 1}</p>
                <h3 className="mt-2 font-display text-xl">{s.t}</h3>
                <p className="mt-2 text-[14px] text-pearl/60">{s.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-16 flex flex-wrap justify-center gap-3">
            <ButtonLink to="/contact" size="lg">Speak to an advisor</ButtonLink>
            <ButtonLink to="/sell" size="lg" variant="outlineLight">Sell your property</ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ================= CONTACT ================= */
export function Contact() {
  const { company } = useDB();
  const ref = usePage('Contact us');
  const items = [
    { icon: Phone, label: 'Call us', value: company.phone, href: telLink(company.phone) },
    { icon: MessageCircle, label: 'WhatsApp', value: `+${company.whatsapp}`, href: waLink(company.whatsapp, `Hello ${company.name}`) },
    { icon: Mail, label: 'Email', value: company.email, href: `mailto:${company.email}` },
    { icon: MapPin, label: 'Office', value: company.address, href: company.mapUrl },
    { icon: Clock, label: 'Hours', value: company.hours },
  ];
  return (
    <div ref={ref}>
      <PageHero eyebrow="Contact us" title="Let's find your next property together" text="Send us a message, call, or chat on WhatsApp — an advisor will respond within one business day." image={IMG.burjKhalifaNight} />
      <section className="bg-pearl py-20">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div className="space-y-4" data-reveal="left">
            {items.map((it) => {
              const body = (
                <>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ink text-gold"><it.icon className="h-5 w-5" /></span>
                  <span><span className="block text-[12px] font-semibold uppercase tracking-[.18em] text-mute">{it.label}</span><span className="mt-0.5 block break-words text-[15.5px] font-semibold text-ink">{it.value}</span></span>
                </>
              );
              return it.href ? (
                <a key={it.label} href={it.href} target={it.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:ring-1 hover:ring-gold/40">{body}</a>
              ) : (
                <div key={it.label} className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-card">{body}</div>
              );
            })}
            <a href={waLink(company.whatsapp, `Hello ${company.name}, I would like to speak with an advisor.`)} target="_blank" rel="noreferrer" className={btnClass('gold', 'lg', 'w-full')}><MessageCircle className="h-5 w-5" /> Start a WhatsApp chat</a>
          </div>
          <div className="card-lux p-6 sm:p-10" data-reveal="right">
            <h2 className="font-display text-[30px]">Send us a message</h2>
            <p className="mb-8 mt-2 text-[15px] text-mute">Tell us about the property you are looking for, or anything else we can help with.</p>
            <InquiryForm type="general" source="Contact page" submitLabel="Send message" idPrefix="contact" />
          </div>
        </div>
      </section>
    </div>
  );
}

/* ================= SELL ================= */
export function Sell() {
  const ref = usePage('Sell your property');
  const why = [
    { icon: LineChart, t: 'Accurate valuation', d: 'Pricing based on recent transactions and live demand.' },
    { icon: Camera, t: 'Premium presentation', d: 'Professional photography and compelling listing copy.' },
    { icon: Award, t: 'Qualified buyers', d: 'We pre-qualify every buyer before viewings.' },
    { icon: FileSignature, t: 'Hassle-free transfer', d: 'We coordinate NOCs, trustees and transfer day.' },
  ];
  return (
    <div ref={ref}>
      <PageHero eyebrow="Sell your property" title="Sell with confidence, at the right price" text="Request a complimentary valuation and a tailored marketing plan from our sales team." image={IMG.townhouseHill} />
      <section className="bg-pearl py-20">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="eyebrow" data-reveal="fade">Why list with us</p>
            <SplitText text="A marketing plan built around your property" className="h-display mt-4 text-[32px] sm:text-[40px]" />
            <div className="mt-8 space-y-5">
              {why.map((w, k) => (
                <div key={w.t} className="flex gap-4" data-reveal="up" data-delay={String(k * 0.1)}>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ink text-gold"><w.icon className="h-5 w-5" /></span>
                  <div><h3 className="font-display text-xl">{w.t}</h3><p className="mt-1 text-[15px] text-ink/65">{w.d}</p></div>
                </div>
              ))}
            </div>
          </div>
          <div className="card-lux p-6 sm:p-10" data-reveal="right">
            <h2 className="font-display text-[30px]">Request a valuation</h2>
            <p className="mb-8 mt-2 text-[15px] text-mute">Share a few details and we will prepare your valuation within 48 hours.</p>
            <InquiryForm type="sell" source="Sell your property form" withSell submitLabel="Request valuation" idPrefix="sell" />
          </div>
        </div>
      </section>
    </div>
  );
}

/* ================= AGENTS ================= */
export function Agents() {
  const { agents, properties } = useDB();
  const ref = usePage('Our agents', [agents.length]);
  const active = agents.filter((a) => a.active);
  return (
    <div ref={ref}>
      <PageHero eyebrow="Our agents" title="Advisors who know Dubai, street by street" text="Multilingual, specialised and always reachable — meet the team behind every successful move." image={IMG.officeMeeting} />
      <section className="bg-pearl py-20">
        <div className="container-site">
          {active.length === 0 ? (
            <EmptyState icon={<Languages className="h-6 w-6" />} title="Our team page is being updated" text="Please contact the office and we will connect you with the right advisor." action={<ButtonLink to="/contact">Contact us</ButtonLink>} />
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {active.map((a, k) => {
                const count = properties.filter((p) => p.agentId === a.id && isPublic(p)).length;
                return (
                  <article key={a.id} className="group card-lux overflow-hidden" data-reveal="up" data-delay={String(k * 0.1)}>
                    <div className="relative grid aspect-[4/4] place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_25%,#2c2416,#0b0b0b_70%)]">
                      {a.photo ? <img src={a.photo} alt={a.name} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" /> : <span className="font-display text-[64px] text-gold transition duration-700 group-hover:scale-110">{initials(a.name)}</span>}
                      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/80 to-transparent" />
                      <p className="absolute bottom-4 left-5 text-[12px] font-semibold uppercase tracking-[.18em] text-gold">{a.experienceYears} yrs experience</p>
                    </div>
                    <div className="p-6">
                      <h2 className="font-display text-[22px]">{a.name}</h2>
                      <p className="text-[14px] text-gold-deep">{a.title}</p>
                      <p className="mt-3 text-[14px] leading-relaxed text-ink/65">{a.bio}</p>
                      <p className="mt-3 flex items-center gap-1.5 text-[13px] text-mute"><Languages className="h-4 w-4" />{a.languages.join(', ')}</p>
                      <p className="mt-1 text-[13px] text-mute">{count} active listing{count === 1 ? '' : 's'}</p>
                      <div className="mt-5 grid grid-cols-3 gap-2">
                        <a href={waLink(a.whatsapp, `Hello ${a.name}, I found you on the Orakzai Star Properties website.`)} target="_blank" rel="noreferrer" className={btnClass('gold', 'sm', 'w-full !px-0')} aria-label={`WhatsApp ${a.name}`}><MessageCircle className="h-4 w-4" /></a>
                        <a href={telLink(a.phone)} className={btnClass('outline', 'sm', 'w-full !px-0')} aria-label={`Call ${a.name}`}><Phone className="h-4 w-4" /></a>
                        <a href={`mailto:${a.email}`} className={btnClass('outline', 'sm', 'w-full !px-0')} aria-label={`Email ${a.name}`}><Mail className="h-4 w-4" /></a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/* ================= PRIVACY ================= */
export function Privacy() {
  const { company } = useDB();
  const ref = usePage('Privacy policy');
  return (
    <div ref={ref}>
      <PageHero eyebrow="Legal" title="Privacy policy" text="How we collect, use and protect your personal information." />
      <section className="bg-pearl py-20">
        <div className="container-site">
          <div className="prose-lux mx-auto max-w-3xl rounded-2xl bg-white p-8 shadow-card sm:p-12">
            <p className="text-[13px] text-mute">Template text for demonstration — to be reviewed by the client's legal advisor before launch.</p>
            <h2>1. Who we are</h2>
            <p>{company.name} ("we", "us") is a real estate brokerage based in {company.address}. This policy explains how we handle personal data collected through this website.</p>
            <h2>2. Information we collect</h2>
            <ul><li>Contact details you provide in forms (name, email, phone number).</li><li>Details of the property you are interested in or wish to sell.</li><li>Basic technical data such as browser type and pages visited.</li></ul>
            <h2>3. How we use your information</h2>
            <p>We use your information to respond to inquiries, arrange viewings, provide valuations, and send relevant property updates where you have agreed to receive them.</p>
            <h2>4. Sharing</h2>
            <p>We do not sell your data. We may share it with developers, landlords or service providers strictly to fulfil your request, or where required by UAE law.</p>
            <h2>5. Retention & security</h2>
            <p>We keep personal data only as long as needed for the purposes above and protect it with appropriate technical and organisational measures.</p>
            <h2>6. Your rights</h2>
            <p>You may request access to, correction of, or deletion of your personal data at any time by emailing <a className="text-gold-deep underline" href={`mailto:${company.email}`}>{company.email}</a>.</p>
            <h2>7. Contact</h2>
            <p>Questions about this policy can be sent to {company.email} or {company.phone}.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ================= 404 ================= */
export function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <section className="relative grid min-h-[80vh] place-items-center overflow-hidden bg-ink px-6 pt-[120px] text-center text-white">
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full bg-gold/15 blur-3xl" />
      <div className="relative">
        <p className="font-display text-[120px] leading-none gold-text">404</p>
        <h1 className="mt-4 font-display text-[32px]">This address doesn't exist</h1>
        <p className="mx-auto mt-3 max-w-md text-pearl/65">The page you are looking for may have moved. Let us guide you back.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/">Back to home</ButtonLink>
          <Link to="/properties" className={btnClass('outlineLight')}>Browse properties</Link>
        </div>
      </div>
    </section>
  );
}
