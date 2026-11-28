import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Info, Lock, Mail } from 'lucide-react';
import { Redirect } from '@/components/ui/Redirect';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Form';
import { login, useSession } from '@/lib/auth';
import { useDB } from '@/lib/store';
import { useDocumentTitle } from '@/lib/hooks';
import { IMG, sized } from '@/lib/images';

export default function Login() {
  useDocumentTitle('Admin sign in');
  const session = useSession();
  const { admin } = useDB();
  const nav = useNavigate();
  const loc = useLocation() as { state?: { from?: string } };
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (session) return <Redirect to={loc.state?.from || '/admin'} />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    if (!email || !pw) return setErr('Enter your email and password.');
    setBusy(true);
    await new Promise((r) => setTimeout(r, 500));
    if (login(email, pw)) nav(loc.state?.from || '/admin', { replace: true });
    else setErr('Incorrect email or password.');
    setBusy(false);
  };
  const fill = () => { setEmail(admin.email); setPw(admin.password); setErr(''); };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <img src={sized(IMG.marinaNight, 1600)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" onError={(e) => (e.currentTarget.style.display = 'none')} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/20" />
        <div className="absolute inset-x-0 bottom-0 p-14 text-white">
          <p className="eyebrow eyebrow-light">Admin dashboard</p>
          <h1 className="h-display mt-5 max-w-lg text-[48px]">Manage every listing, lead and advisor in one place.</h1>
          <div className="gold-rule mt-8 max-w-xs" />
        </div>
      </div>
      <div className="flex flex-col px-6 py-10 sm:px-12">
        <Link to="/" className="inline-flex items-center gap-2 self-start text-[13.5px] font-semibold text-mute hover:text-ink"><ArrowLeft className="h-4 w-4" /> Back to website</Link>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
          <Logo height={96} className="self-center" />
          <h2 className="mt-10 text-center font-display text-[30px]">Welcome back</h2>
          <p className="mt-1 text-center text-[14.5px] text-mute">Sign in to the Orakzai Star Properties dashboard.</p>
          <form onSubmit={submit} className="mt-8 space-y-4" noValidate data-login-form>
            <Field label="Email" htmlFor="l-email">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
                <Input id="l-email" type="email" autoComplete="username" className="pl-11" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@orakzaistar.ae" invalid={!!err} />
              </div>
            </Field>
            <Field label="Password" htmlFor="l-pw">
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
                <Input id="l-pw" type={show ? 'text' : 'password'} autoComplete="current-password" className="pl-11 pr-12" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="••••••••" invalid={!!err} />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-mute hover:text-ink" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </div>
            </Field>
            {err && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-[13.5px] font-medium text-red-700">{err}</p>}
            <Button type="submit" size="lg" loading={busy} className="w-full">Sign in</Button>
          </form>
          <div className="mt-6 rounded-xl border border-gold/30 bg-gold/[.07] p-4 text-[13px] text-ink/80" data-demo-credentials>
            <p className="flex items-center gap-2 font-bold text-ink"><Info className="h-4 w-4 text-gold-deep" /> Demo credentials</p>
            <p className="mt-2">Email: <code className="font-semibold">admin@orakzaistar.ae</code><br />Password: <code className="font-semibold">OSP@demo2026</code></p>
            <button type="button" onClick={fill} className="mt-2 font-semibold text-gold-deep underline-offset-2 hover:underline">Fill demo credentials</button>
            <p className="mt-2 text-[12px] text-mute">Demonstration sign-in stored in this browser only — not production security.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
