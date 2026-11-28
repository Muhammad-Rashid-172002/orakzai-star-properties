import { useEffect, useRef } from 'react';

/** Subtle gold cursor ring for desktop pointers; grows over interactive elements. */
export function LuxCursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let x = -100, y = -100, rx = x, ry = y, raf = 0;
    const r = ring.current!, d = dot.current!;
    r.style.opacity = d.style.opacity = '1';
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      d.style.transform = `translate3d(${x}px,${y}px,0)`;
      const t = e.target as HTMLElement;
      r.classList.toggle('is-hover', !!t.closest('a,button,[role=button],input,select,textarea,label,[data-cursor]'));
    };
    const loop = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      r.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    const leave = () => (r.style.opacity = d.style.opacity = '0');
    const enter = () => (r.style.opacity = d.style.opacity = '1');
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    document.addEventListener('pointerenter', enter);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      document.removeEventListener('pointerenter', enter);
    };
  }, []);
  return (
    <>
      <div ref={ring} className="lux-cursor hidden opacity-0 [@media(hover:hover)_and_(pointer:fine)]:block" aria-hidden />
      <div ref={dot} className="lux-cursor-dot hidden opacity-0 [@media(hover:hover)_and_(pointer:fine)]:block" aria-hidden />
    </>
  );
}
