import { createElement } from 'react';

/** Renders a headline as masked words, animated by useReveal ([data-split]). */
export function SplitText({ text, as = 'h2', className = '', delay }: { text: string; as?: 'h1' | 'h2' | 'h3' | 'p'; className?: string; delay?: number }) {
  const words = text.trim().split(/\s+/);
  return createElement(
    as,
    { className, 'data-split': '', 'data-delay': delay, 'aria-label': text },
    words.map((w, i) => (
      <span key={i} aria-hidden="true">
        <span className="w inline-block overflow-hidden pb-[.08em] -mb-[.08em] align-top">
          <span className="inline-block">{w}</span>
        </span>
        {i < words.length - 1 ? ' ' : ''}
      </span>
    )),
  );
}
