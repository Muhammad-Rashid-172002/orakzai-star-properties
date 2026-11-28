import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { Button } from './Button';

/* ---------------- Modal ---------------- */
export function Modal({ open, onClose, title, children, width = 'max-w-lg', footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; width?: string; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    setTimeout(() => ref.current?.querySelector<HTMLElement>('input,select,textarea,button')?.focus(), 30);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, [open]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 animate-fadeIn bg-ink/70 backdrop-blur-sm" onClick={onClose} />
      <div ref={ref} className={`relative flex max-h-[92vh] w-full ${width} animate-pop flex-col overflow-hidden rounded-t-2xl bg-white shadow-lux sm:rounded-2xl`}>
        <div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
          <h2 className="font-display text-xl text-ink">{title}</h2>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full text-ink/60 hover:bg-ink/5 hover:text-ink" aria-label="Close dialog">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-ink/10 bg-pearl/60 px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

/* ---------------- Toasts + Confirm ---------------- */
type Tone = 'success' | 'error' | 'info';
type Toast = { id: number; tone: Tone; title: string; text?: string };
type ConfirmOpts = { title: string; message: string; confirmLabel?: string; danger?: boolean };

const Ctx = createContext<{ toast: (tone: Tone, title: string, text?: string) => void; confirm: (o: ConfirmOpts) => Promise<boolean> } | null>(null);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [dialog, setDialog] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null);

  const toast = useCallback((tone: Tone, title: string, text?: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, tone, title, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => setDialog({ ...o, resolve })), []);
  const close = (v: boolean) => {
    dialog?.resolve(v);
    setDialog(null);
  };

  const icon = { success: <CheckCircle2 className="h-5 w-5 text-emerald-500" />, error: <XCircle className="h-5 w-5 text-red-500" />, info: <Info className="h-5 w-5 text-gold" /> };

  return (
    <Ctx.Provider value={{ toast, confirm }}>
      {children}
      {createPortal(
        <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} role="status" className="pointer-events-auto flex animate-fadeUp items-start gap-3 rounded-xl border border-gold/25 bg-ink p-4 text-pearl shadow-lux">
              {icon[t.tone]}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{t.title}</p>
                {t.text && <p className="mt-0.5 text-[13px] text-pearl/65">{t.text}</p>}
              </div>
              <button onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} className="text-pearl/50 hover:text-pearl" aria-label="Dismiss">
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>,
        document.body,
      )}
      <Modal
        open={!!dialog}
        onClose={() => close(false)}
        title={dialog?.title ?? ''}
        width="max-w-md"
        footer={
          <>
            <Button variant="outline" onClick={() => close(false)}>Cancel</Button>
            <Button variant={dialog?.danger ? 'danger' : 'gold'} onClick={() => close(true)} data-confirm>
              {dialog?.confirmLabel ?? 'Confirm'}
            </Button>
          </>
        }
      >
        <div className="flex gap-3">
          {dialog?.danger && <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />}
          <p className="text-[15px] text-ink/75">{dialog?.message}</p>
        </div>
      </Modal>
    </Ctx.Provider>
  );
}

export function useFeedback() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useFeedback outside provider');
  return c;
}

/* ---------------- Misc ---------------- */
export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink/15 bg-white/60 px-6 py-14 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-gold/10 text-gold-deep">{icon}</div>
      <h3 className="font-display text-xl text-ink">{title}</h3>
      <p className="mt-2 max-w-md text-[15px] text-mute">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="fixed inset-x-0 top-0 z-[120] h-[2px] origin-left animate-progress bg-gradient-to-r from-gold-deep via-gold to-gold-soft" role="progressbar" aria-label="Loading page" />
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-lg bg-ink/[.06] ${className}`}>
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
  );
}
