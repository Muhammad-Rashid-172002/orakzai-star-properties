import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

type Variant = 'gold' | 'dark' | 'outline' | 'ghost' | 'light' | 'danger' | 'outlineLight';
type Size = 'sm' | 'md' | 'lg';

const base =
  'relative inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-wide transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap select-none';
const variants: Record<Variant, string> = {
  gold: 'btn-gold text-ink shadow-gold hover:-translate-y-0.5',
  dark: 'bg-ink text-pearl hover:bg-ink-3 hover:-translate-y-0.5',
  outline: 'border border-ink/15 text-ink hover:border-gold hover:text-ink bg-white/60 hover:bg-white',
  outlineLight: 'border border-white/30 text-white hover:border-gold hover:text-gold bg-white/5 backdrop-blur',
  ghost: 'text-ink hover:bg-ink/5',
  light: 'bg-white text-ink hover:bg-pearl',
  danger: 'bg-red-600 text-white hover:bg-red-700',
};
const sizes: Record<Size, string> = { sm: 'h-9 px-4 text-[13px]', md: 'h-11 px-6 text-sm', lg: 'h-[52px] px-8 text-[15px]' };

export const btnClass = (v: Variant = 'gold', s: Size = 'md', extra = '') => `${base} ${variants[v]} ${sizes[s]} ${extra}`;

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; loading?: boolean; icon?: ReactNode };
export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button(
  { variant = 'gold', size = 'md', loading, icon, className = '', children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} disabled={disabled || loading} className={btnClass(variant, size, className)} {...rest}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
});

export function ButtonLink({ variant = 'gold', size = 'md', className = '', icon, children, ...rest }: LinkProps & { variant?: Variant; size?: Size; icon?: ReactNode }) {
  return (
    <Link className={btnClass(variant, size, className)} {...rest}>
      {icon}
      {children}
    </Link>
  );
}
