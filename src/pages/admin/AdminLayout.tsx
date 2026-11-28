import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell, Building2, ExternalLink, FileText, FolderTree, Inbox, LayoutDashboard, LogOut, MapPin, Menu, Search, Settings, UserCircle2, Users, X, Landmark,
} from 'lucide-react';
import { Redirect } from '@/components/ui/Redirect';
import { Logo } from '@/components/ui/Logo';
import { Skeleton } from '@/components/ui/Feedback';
import { logout, useSession } from '@/lib/auth';
import { useDB } from '@/lib/store';
import { initials } from '@/lib/format';

const NAV = [
  { group: 'Overview', items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }] },
  { group: 'Listings', items: [
    { to: '/admin/properties', label: 'Properties', icon: Building2 },
    { to: '/admin/categories', label: 'Categories', icon: FolderTree },
    { to: '/admin/locations', label: 'Locations', icon: MapPin },
  ] },
  { group: 'CRM', items: [
    { to: '/admin/inquiries', label: 'Inquiries', icon: Inbox, badge: true },
    { to: '/admin/agents', label: 'Agents', icon: Users },
  ] },
  { group: 'Website', items: [
    { to: '/admin/content', label: 'Content', icon: FileText },
    { to: '/admin/company', label: 'Company info', icon: Landmark },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
    { to: '/admin/profile', label: 'My profile', icon: UserCircle2 },
  ] },
];

function AdminLoader() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-9 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}</div>
      <Skeleton className="h-72" />
    </div>
  );
}

export default function AdminLayout() {
  const session = useSession();
  const { inquiries, admin } = useDB();
  const loc = useLocation();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  if (!session) return <Redirect to="/admin/login" state={{ from: loc.pathname }} />;
  const pending = inquiries.filter((i) => i.status === 'new').length;
  const search = (e: FormEvent) => {
    e.preventDefault();
    nav(`/admin/properties?q=${encodeURIComponent(q)}`);
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-pearl/70">
      <div className="flex items-center justify-between px-5 pb-4 pt-5">
        <Logo to="/admin" plaque height={58} />
        <button className="grid h-10 w-10 place-items-center rounded-full border border-white/10 lg:hidden" onClick={() => setOpen(false)} aria-label="Close sidebar"><X className="h-5 w-5" /></button>
      </div>
      <div className="mx-5 mb-2 h-px bg-gradient-to-r from-gold/50 to-transparent" />
      <nav className="flex-1 overflow-y-auto px-3 py-3" aria-label="Admin">
        {NAV.map((g) => (
          <div key={g.group} className="mb-5">
            <p className="mb-2 px-3 text-[10.5px] font-bold uppercase tracking-[.22em] text-pearl/35">{g.group}</p>
            {g.items.map((it) => (
              <NavLink
                key={it.to}
                to={it.to}
                end={'end' in it ? it.end : false}
                className={({ isActive }) => `group mb-0.5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-semibold transition ${isActive ? 'bg-gradient-to-r from-gold/20 to-transparent text-gold' : 'hover:bg-white/5 hover:text-white'}`}
              >
                <it.icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
                <span className="flex-1">{it.label}</span>
                {'badge' in it && pending > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1.5 text-[11px] font-bold text-ink">{pending}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <Link to="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-semibold hover:bg-white/5 hover:text-white"><ExternalLink className="h-[18px] w-[18px]" /> View website</Link>
        <button onClick={() => { logout(); nav('/admin/login'); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-semibold hover:bg-white/5 hover:text-white" data-logout><LogOut className="h-[18px] w-[18px]" /> Sign out</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F2EC]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation">
          <div className="absolute inset-0 animate-fadeIn bg-ink/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[280px] animate-drawerLeft shadow-lux">{sidebar}</div>
        </div>
      )}
      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 border-b border-ink/[.06] bg-white/90 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button className="grid h-10 w-10 place-items-center rounded-xl border border-ink/10 lg:hidden" onClick={() => setOpen(true)} aria-label="Open sidebar" data-admin-menu><Menu className="h-5 w-5" /></button>
            <form onSubmit={search} className="relative hidden max-w-md flex-1 sm:block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
              <label htmlFor="adm-search" className="sr-only">Search properties</label>
              <input id="adm-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search properties by title or reference…" className="h-10 w-full rounded-xl border border-ink/10 bg-pearl/60 pl-10 pr-3 text-[14px] outline-none focus:border-gold focus:bg-white" />
            </form>
            <div className="ml-auto flex items-center gap-2">
              <Link to="/admin/inquiries?status=new" className="relative grid h-10 w-10 place-items-center rounded-xl border border-ink/10 hover:border-gold" aria-label={`${pending} new inquiries`}>
                <Bell className="h-[18px] w-[18px]" />
                {pending > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[10.5px] font-bold text-ink">{pending}</span>}
              </Link>
              <Link to="/admin/profile" className="flex items-center gap-2 rounded-xl px-2 py-1 hover:bg-pearl">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-[13px] font-bold text-gold">{initials(admin.name)}</span>
                <span className="hidden text-left leading-tight sm:block"><span className="block text-[13.5px] font-bold">{admin.name}</span><span className="text-[12px] text-mute">{admin.role}</span></span>
              </Link>
            </div>
          </div>
        </header>
        <main className="px-4 py-7 sm:px-6 lg:px-8">
          <Suspense fallback={<AdminLoader />}>
            <div key={loc.pathname} className="animate-fadeUp">
              <Outlet />
            </div>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
