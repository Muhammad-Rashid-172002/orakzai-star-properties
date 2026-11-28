import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { LuxCursor } from './Cursor';
import { PageLoader } from '@/components/ui/Feedback';
import { useDB } from '@/lib/store';
import { waLink } from '@/lib/format';
import { scrollToTop, useSmoothScroll, ScrollTrigger } from '@/lib/motion';

export function SiteLayout() {
  const { company, settings } = useDB();
  const loc = useLocation();
  useSmoothScroll(settings.smoothScroll);
  useEffect(() => {
    if (!loc.hash) scrollToTop();
    const t = setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => clearTimeout(t);
  }, [loc.pathname, loc.hash]);
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:font-semibold">Skip to content</a>
      <Header />
      <main id="main" className="flex-1">
        <Suspense fallback={<div className="min-h-[70vh] bg-pearl"><PageLoader /></div>}>
          <div key={loc.pathname} className="page-enter">
            <Outlet />
          </div>
        </Suspense>
      </main>
      <Footer />
      <a
        href={waLink(company.whatsapp, `Hello ${company.name}, I am interested in your properties.`)}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="group fixed bottom-5 right-5 z-40 flex h-14 items-center gap-2 overflow-hidden rounded-full bg-[#25D366] pl-4 pr-4 text-white shadow-[0_14px_30px_-10px_rgba(37,211,102,.7)] transition-all duration-500 hover:pr-6"
        data-whatsapp-fab
      >
        <MessageCircle className="h-6 w-6 fill-white/20" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-500 group-hover:max-w-[140px]">Chat with us</span>
      </a>
      {settings.enableCursor && <LuxCursor />}
    </div>
  );
}
