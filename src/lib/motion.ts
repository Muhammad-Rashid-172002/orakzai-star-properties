import { useEffect, useLayoutEffect, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;
const tick = (t: number) => lenis?.raf(t * 1000);

/** Cinematic smooth scrolling, wired into GSAP's ticker so ScrollTrigger stays in sync. */
export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled || reduced() || window.matchMedia('(pointer: coarse)').matches) return;
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, [enabled]);
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true });
  else window.scrollTo(0, 0);
}
export function scrollToEl(el: HTMLElement | null) {
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -100 });
  else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
}

/** Mark the document as animation-capable (hides [data-reveal] until animated). */
export function enableAnimClass() {
  if (!reduced()) document.documentElement.classList.add('js-anim');
}

const splitWords = (el: HTMLElement) => el.querySelectorAll<HTMLElement>('.w > span');

/**
 * Scroll-driven reveal system. Inside `root`:
 *  [data-reveal="up|fade|left|right|scale"]   section reveals
 *  [data-split]                               word-by-word headline reveal
 *  [data-line]                                gold rule draws in
 *  [data-parallax="0.15"]                     parallax depth on scroll
 *  [data-count="120"]                         animated counters
 *  [data-clip]                                image curtain reveal
 */
export function useReveal(root: RefObject<HTMLElement>, deps: unknown[] = []) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    if (reduced()) {
      el.querySelectorAll<HTMLElement>('[data-count]').forEach((n) => (n.textContent = n.dataset.count || ''));
      return;
    }
    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>('[data-reveal]').forEach((n) => {
        const kind = n.dataset.reveal || 'up';
        const from: gsap.TweenVars = { opacity: 0 };
        if (kind === 'up') from.y = 46;
        if (kind === 'left') from.x = -50;
        if (kind === 'right') from.x = 50;
        if (kind === 'scale') from.scale = 0.94;
        gsap.fromTo(n, from, {
          opacity: 1, x: 0, y: 0, scale: 1, duration: 1.1, ease: 'power3.out',
          delay: parseFloat(n.dataset.delay || '0'),
          scrollTrigger: { trigger: n, start: 'top 88%', once: true },
        });
      });
      el.querySelectorAll<HTMLElement>('[data-split]').forEach((n) => {
        const words = splitWords(n);
        gsap.fromTo(words, { yPercent: 110 }, {
          yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.06,
          delay: parseFloat(n.dataset.delay || '0'),
          scrollTrigger: { trigger: n, start: 'top 90%', once: true },
        });
      });
      el.querySelectorAll<HTMLElement>('[data-line]').forEach((n) => {
        gsap.fromTo(n, { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: 'power3.inOut', scrollTrigger: { trigger: n, start: 'top 92%', once: true } });
      });
      el.querySelectorAll<HTMLElement>('[data-parallax]').forEach((n) => {
        const s = parseFloat(n.dataset.parallax || '0.15');
        gsap.fromTo(n, { yPercent: -s * 50 }, { yPercent: s * 50, ease: 'none', scrollTrigger: { trigger: n.parentElement || n, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      el.querySelectorAll<HTMLElement>('[data-count]').forEach((n) => {
        const target = parseFloat(n.dataset.count || '0');
        const o = { v: 0 };
        gsap.to(o, {
          v: target, duration: 2, ease: 'power2.out',
          onUpdate: () => (n.textContent = Math.round(o.v).toLocaleString('en-US')),
          scrollTrigger: { trigger: n, start: 'top 90%', once: true },
        });
      });
      el.querySelectorAll<HTMLElement>('[data-clip]').forEach((n) => {
        gsap.fromTo(n, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.4, ease: 'power4.inOut', scrollTrigger: { trigger: n, start: 'top 85%', once: true } });
      });
    }, el);
    const t = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      clearTimeout(t);
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export { gsap, ScrollTrigger };
