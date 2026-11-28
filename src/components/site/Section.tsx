import type { ReactNode } from 'react';
import { SplitText } from './SplitText';
import { sized } from '@/lib/images';

export function SectionHeading({ eyebrow, title, text, align = 'left', dark, action }: { eyebrow: string; title: string; text?: string; align?: 'left' | 'center'; dark?: boolean; action?: ReactNode }) {
  return (
    <div className={`mb-12 flex flex-col gap-6 ${align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'}`}>
      <div className={align === 'center' ? 'max-w-2xl' : 'max-w-2xl'}>
        <p className={`eyebrow ${dark ? 'eyebrow-light' : ''}`} data-reveal="fade">{eyebrow}</p>
        <SplitText text={title} className={`h-display mt-4 text-[34px] sm:text-[44px] ${dark ? 'text-white' : 'text-ink'}`} />
        {text && <p className={`mt-4 text-[16px] leading-relaxed ${dark ? 'text-pearl/65' : 'text-ink/65'}`} data-reveal="up">{text}</p>}
      </div>
      {action && <div data-reveal="fade">{action}</div>}
    </div>
  );
}

export function PageHero({ eyebrow, title, text, image }: { eyebrow: string; title: string; text?: string; image?: string }) {
  return (
    <section className="relative overflow-hidden bg-ink pb-16 pt-[170px] text-white sm:pb-20 sm:pt-[190px]">
      {image && (
        <div className="absolute inset-0">
          <div className="absolute inset-[-12%_0]" data-parallax="0.25">
            <img src={sized(image, 1800)} alt="" className="h-full w-full object-cover opacity-40" onError={(e) => (e.currentTarget.style.display = 'none')} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/50 to-ink" />
        </div>
      )}
      <div className="pointer-events-none absolute -left-40 top-20 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
      <div className="container-site relative">
        <p className="eyebrow eyebrow-light" data-reveal="fade">{eyebrow}</p>
        <SplitText as="h1" text={title} className="h-display mt-5 max-w-3xl text-[40px] sm:text-[56px]" />
        {text && <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-pearl/70" data-reveal="up" data-delay="0.2">{text}</p>}
        <div className="gold-rule mt-10 max-w-md" data-line />
      </div>
    </section>
  );
}
