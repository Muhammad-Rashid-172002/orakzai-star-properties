import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import filmJson from '@/lib/heroFilm.json';
import { IMG, sized } from '@/lib/images';
import { usePrefersReducedMotion } from '@/lib/hooks';
import { ScrollTrigger } from '@/lib/motion';
import { ButtonLink } from '@/components/ui/Button';

/**
 * Cinematic hero: a professionally shot / rendered film whose playhead follows the scroll.
 *  Desktop  — tall section with a sticky stage; scroll progress → video time (smoothed, no jumps).
 *  Mobile   — the film plays as a muted autoplay loop (scroll-seeking is unreliable on phones).
 *  Reduced motion / no film yet — a still frame.
 */

type FilmMeta = { enabled: boolean; duration: number; desktop: string; mobile: string; poster: string; credits: { title: string; author: string; source: string; url: string }[]; note?: string };
const film = filmJson as FilmMeta;

type Chapter = { range: [number, number, number, number]; eyebrow: string; title: string; text: string };
const CHAPTERS: Chapter[] = [
  { range: [0.16, 0.22, 0.32, 0.38], eyebrow: 'Arrival', title: 'A residence revealed slowly', text: 'Set back behind landscaped grounds, private and calm, minutes from the city.' },
  { range: [0.38, 0.44, 0.53, 0.58], eyebrow: 'Architecture', title: 'Shaped by light and shadow', text: 'Clean lines, deep overhangs and generous terraces built for the Dubai climate.' },
  { range: [0.58, 0.63, 0.71, 0.76], eyebrow: 'The façade', title: 'Glass, stone and open sky', text: 'Full-height glazing and balconies that open every room to the view.' },
  { range: [0.76, 0.8, 0.87, 0.91], eyebrow: 'Outdoor living', title: 'Water, palms and private calm', text: 'An infinity pool and garden designed for long evenings outside.' },
];
const ramp = (p: number, [a, b, c, d]: Chapter['range']) => (p <= a || p >= d ? 0 : p < b ? (p - a) / (b - a) : p <= c ? 1 : 1 - (p - c) / (d - c));
const isMobile = () => window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;

export function CinematicHero({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const [mobile] = useState(() => typeof window !== 'undefined' && isMobile());
  const scrub = film.enabled && !reduced && !mobile;
  const autoplay = film.enabled && !reduced && mobile;
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const chapters = useRef<(HTMLDivElement | null)[]>([]);
  const finale = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!scrub || !section.current || !video.current) return;
    const v = video.current;
    let target = 0, current = 0, raf = 0, duration = film.duration || 0;
    const paint = (p: number) => {
      const set = (el: HTMLElement | null, o: number, dy = 30, interactive = false) => {
        if (!el) return;
        el.style.opacity = String(o);
        el.style.transform = `translateY(${(1 - o) * dy}px)`;
        if (interactive) el.style.pointerEvents = o > 0.4 ? '' : 'none';
      };
      set(intro.current, 1 - Math.min(1, Math.max(0, (p - 0.05) / 0.09)), -40, true);
      chapters.current.forEach((el, i) => set(el, ramp(p, CHAPTERS[i].range)));
      set(finale.current, Math.min(1, Math.max(0, (p - 0.92) / 0.06)), 30, true);
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!duration) return;
      current += (target - current) * 0.12; // eased follow → no sudden jumps
      if (Math.abs(v.currentTime - current) > 1 / 60 && !v.seeking) v.currentTime = current;
    };
    const onMeta = () => {
      duration = v.duration || duration;
      setReady(true);
    };
    v.addEventListener('loadedmetadata', onMeta);
    if (v.readyState >= 1) onMeta();
    paint(0);
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top top+=70',
      end: 'bottom bottom',
      onUpdate: (s) => {
        target = s.progress * Math.max(0, duration - 0.05);
        paint(s.progress);
      },
    });
    raf = requestAnimationFrame(tick);
    return () => {
      st.kill();
      cancelAnimationFrame(raf);
      v.removeEventListener('loadedmetadata', onMeta);
    };
  }, [scrub]);

  const posterSrc = film.enabled ? film.poster : sized(IMG.villaLitDusk, 1920);
  const showVideo = (scrub || autoplay) && !failed;

  return (
    <section ref={section} className={`relative mt-[120px] bg-ink text-white ${scrub && !failed ? 'h-[420vh]' : ''}`} data-hero data-hero-mode={scrub && !failed ? 'scrub' : autoplay ? 'autoplay' : 'still'}>
      <div className={`${scrub && !failed ? 'sticky top-[70px] h-[calc(100svh-70px)]' : 'relative min-h-[calc(100svh-120px)]'} flex flex-col justify-end overflow-hidden`}>
        <img
          src={posterSrc}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${showVideo && ready ? 'opacity-0' : 'opacity-100'} ${!showVideo && !reduced ? 'animate-kenburns' : ''}`}
          onError={(e) => (e.currentTarget.style.display = 'none')}
        />
        {showVideo && (
          <video
            ref={video}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'}`}
            src={mobile ? film.mobile : film.desktop}
            poster={film.poster}
            muted
            playsInline
            preload="auto"
            autoPlay={autoplay}
            loop={autoplay}
            disablePictureInPicture
            aria-hidden
            onCanPlay={() => setReady(true)}
            onError={() => setFailed(true)}
            data-hero-video
          />
        )}
        {/* readability: soft left vignette + bottom fade, kept subtle so the footage leads */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(11,11,11,.78)_0%,rgba(11,11,11,.38)_42%,rgba(11,11,11,0)_68%)] max-md:bg-[linear-gradient(180deg,rgba(11,11,11,.15)_0%,rgba(11,11,11,.35)_45%,rgba(11,11,11,.9)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/50 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink/85 to-transparent" />

        <div ref={intro} className="container-site relative z-10 pb-14 pt-24 sm:pb-20">{children}</div>

        {scrub && !failed && (
          <>
            {CHAPTERS.map((c, i) => (
              <div key={c.title} ref={(el) => (chapters.current[i] = el)} className="pointer-events-none absolute inset-x-0 bottom-0 z-10 opacity-0" aria-hidden>
                <div className="container-site pb-20 sm:pb-24">
                  <p className="eyebrow eyebrow-light">{c.eyebrow}</p>
                  <h2 className="h-display mt-4 max-w-xl text-[36px] [text-shadow:0_2px_30px_rgba(0,0,0,.45)] sm:text-[52px]">{c.title}</h2>
                  <p className="mt-3 max-w-md text-[16px] leading-relaxed text-pearl/80 [text-shadow:0_1px_12px_rgba(0,0,0,.5)]">{c.text}</p>
                  <div className="mt-6 h-px w-24 bg-gradient-to-r from-gold to-transparent" />
                </div>
              </div>
            ))}
            <div ref={finale} className="absolute inset-x-0 bottom-0 z-10 opacity-0" style={{ pointerEvents: 'none' }}>
              <div className="container-site pb-20 sm:pb-24">
                <p className="eyebrow eyebrow-light">Orakzai Star Properties</p>
                <h2 className="h-display mt-4 max-w-2xl text-[38px] sm:text-[56px]">Find the home that matches your ambition</h2>
                <div className="mt-8 flex flex-wrap gap-3">
                  <ButtonLink to="/properties" size="lg">Explore Properties <ArrowRight className="h-4 w-4" /></ButtonLink>
                  <ButtonLink to="/contact" size="lg" variant="outlineLight"><MessageCircle className="h-4 w-4" /> Contact Us</ButtonLink>
                </div>
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0 z-20 h-[2px] bg-white/10"><div ref={bar} className="h-full origin-left scale-x-0 bg-gradient-to-r from-gold-deep to-gold" /></div>
          </>
        )}
        {film.enabled && (film.note || film.credits.length > 0) && (
          <p className="absolute bottom-3 right-4 z-20 text-[10.5px] text-white/45">
            {film.note || `Footage: ${film.credits.map((c) => `${c.author} / ${c.source}`).join(' · ')} — demonstration only`}
          </p>
        )}
      </div>
    </section>
  );
}
