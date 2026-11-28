import { useState, type ImgHTMLAttributes } from 'react';
import { Building2 } from 'lucide-react';
import { sized, srcSet } from '@/lib/images';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src: string;
  width?: number; // requested CDN width
  sizes?: string;
  wrapperClass?: string;
  priority?: boolean;
};

/** Image with shimmer placeholder, responsive srcset, lazy loading and an on-brand fallback. */
export function Img({ src, alt = '', width = 1200, sizes = '100vw', className = '', wrapperClass = '', priority, ...rest }: Props) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>(src ? 'loading' : 'error');
  return (
    <div className={`${/\b(absolute|fixed)\b/.test(wrapperClass) ? '' : 'relative'} overflow-hidden bg-ink-3 ${wrapperClass}`}>
      {state === 'loading' && (
        <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-ink-3 to-ink-4">
          <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/[.06] to-transparent" />
        </div>
      )}
      {state === 'error' ? (
        <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(120%_90%_at_30%_10%,#2a2416,#0b0b0b)]">
          <div className="flex flex-col items-center gap-2 text-gold/70">
            <Building2 className="h-8 w-8" strokeWidth={1.2} aria-hidden />
            <span className="text-[11px] uppercase tracking-[.2em] text-pearl/50">Image coming soon</span>
          </div>
        </div>
      ) : (
        <img
          src={sized(src, width)}
          srcSet={srcSet(src)}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('ok')}
          onError={() => setState('error')}
          className={`h-full w-full object-cover transition-[opacity,transform] duration-700 ${state === 'ok' ? 'opacity-100' : 'opacity-0'} ${className}`}
          {...rest}
        />
      )}
    </div>
  );
}
