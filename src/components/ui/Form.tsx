import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

export const inputClass = (dark = false, invalid = false) =>
  `w-full rounded-xl border px-4 text-[15px] outline-none transition placeholder:text-mute/80 focus:ring-2 focus:ring-gold/40 ${
    dark ? 'bg-white/5 border-white/15 text-white placeholder:text-white/40 focus:border-gold' : 'bg-white border-ink/12 text-ink focus:border-gold'
  } ${invalid ? '!border-red-500 focus:!ring-red-200' : ''}`;

type FieldProps = { label: string; error?: string; hint?: string; required?: boolean; dark?: boolean; children: ReactNode; htmlFor?: string; className?: string };
export function Field({ label, error, hint, required, dark, children, htmlFor, className = '' }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={`mb-1.5 block text-[13px] font-semibold ${dark ? 'text-white/80' : 'text-ink/80'}`}>
        {label}
        {required && <span className="ml-0.5 text-gold-deep">*</span>}
      </label>
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 text-[12.5px] font-medium text-red-600">{error}</p>
      ) : hint ? (
        <p className={`mt-1.5 text-[12.5px] ${dark ? 'text-white/45' : 'text-mute'}`}>{hint}</p>
      ) : null}
    </div>
  );
}

type I = InputHTMLAttributes<HTMLInputElement> & { dark?: boolean; invalid?: boolean };
export const Input = ({ dark, invalid, className = '', ...p }: I) => <input className={`${inputClass(dark, invalid)} h-12 ${className}`} aria-invalid={invalid || undefined} {...p} />;

type S = SelectHTMLAttributes<HTMLSelectElement> & { dark?: boolean; invalid?: boolean };
export const Select = ({ dark, invalid, className = '', children, ...p }: S) => (
  <select className={`${inputClass(dark, invalid)} h-12 appearance-none bg-[length:14px] bg-[right_14px_center] bg-no-repeat pr-10 select-chevron ${className}`} aria-invalid={invalid || undefined} {...p}>
    {children}
  </select>
);

type T = TextareaHTMLAttributes<HTMLTextAreaElement> & { dark?: boolean; invalid?: boolean };
export const Textarea = ({ dark, invalid, className = '', ...p }: T) => <textarea className={`${inputClass(dark, invalid)} min-h-[120px] py-3 ${className}`} aria-invalid={invalid || undefined} {...p} />;

export function Toggle({ checked, onChange, label, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; id?: string }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${checked ? 'bg-gold' : 'bg-ink/15'}`}
    >
      <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${checked ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
    </button>
  );
}
