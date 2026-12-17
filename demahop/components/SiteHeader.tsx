'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/properties', label: 'Properties' },
  { href: '/projects', label: 'Projects' },
  { href: '/services', label: 'Services' },
  { href: '/about', label: 'About' },
  { href: '/team', label: 'Team' },
  { href: '/insights', label: 'Journal' },
];

const MOBILE_EXTRA_LINKS = [
  { href: '/contact', label: 'Contact' },
  { href: '/admin', label: 'Admin Portal' },
];

const PREFETCH_ROUTES = [
  '/',
  '/properties',
  '/projects',
  '/services',
  '/about',
  '/team',
  '/insights',
  '/contact',
];

// Track server-warmed routes once per browser session so initial clicks never stall on cold route compilation
const warmedRoutes = new Set<string>();
const prefetchedRoutes = new Set<string>();

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const ensureRoutePrefetched = (route: string) => {
    if (!prefetchedRoutes.has(route)) {
      prefetchedRoutes.add(route);
      try {
        router.prefetch(route);
      } catch {
        // Ignore prefetch errors during rapid teardown
      }
    }
    if (!warmedRoutes.has(route)) {
      warmedRoutes.add(route);
      void fetch(route, {
        method: 'GET',
        credentials: 'same-origin',
        priority: 'low',
      } as RequestInit).catch(() => {});
    }
  };

  // Warm current route immediately + prefetch & warm unvisited navigation routes sequentially once per session
  useEffect(() => {
    warmedRoutes.add(pathname);
    prefetchedRoutes.add(pathname);

    let cancelled = false;
    const routesToWarm = PREFETCH_ROUTES.filter((route) => route !== pathname);

    for (const route of routesToWarm) {
      if (!prefetchedRoutes.has(route)) {
        prefetchedRoutes.add(route);
        try {
          router.prefetch(route);
        } catch {
          // Ignore prefetch errors during rapid teardown
        }
      }
    }

    const warmSequentially = async () => {
      await new Promise((r) => setTimeout(r, 150));
      for (const route of routesToWarm) {
        if (cancelled) return;
        if (warmedRoutes.has(route)) continue;
        warmedRoutes.add(route);
        try {
          await fetch(route, {
            method: 'GET',
            credentials: 'same-origin',
            priority: 'low',
          } as RequestInit);
        } catch {
          // Ignore background warmup failures
        }
        await new Promise((r) => setTimeout(r, 40));
      }
    };

    void warmSequentially();

    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  const overHero = isHome && !scrolled && !mobileOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        overHero
          ? 'bg-gradient-to-b from-black/65 via-black/30 to-transparent text-white border-b border-white/10'
          : 'bg-[#F7F6F3]/92 backdrop-blur-xl text-[#141516] border-b border-black/10 shadow-[0_8px_30px_rgba(20,21,22,0.06)]'
      }`}
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 h-16 md:h-[76px] flex items-center justify-between gap-3 lg:gap-6">
        {/* Zone 1: Bold Display Brand Wordmark */}
        <Link
          href="/"
          prefetch={true}
          onMouseEnter={() => ensureRoutePrefetched('/')}
          className="font-display text-xl sm:text-2xl tracking-[0.14em] font-extrabold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A84A24]"
        >
          DEMAHOP
        </Link>

        {/* Zone 2: Concise Single-Line Navigation Links Including Home & Team */}
        <nav
          aria-label="Primary navigation"
          className={`hidden md:flex items-center gap-0.5 lg:gap-1.5 px-1.5 lg:px-2 py-1.5 rounded-[50px] text-xs lg:text-sm font-semibold transition-colors ${
            overHero
              ? 'bg-black/30 backdrop-blur-md border border-white/15'
              : 'bg-white/85 border border-black/10 shadow-xs'
          }`}
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/'
                ? pathname === '/'
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                onMouseEnter={() => ensureRoutePrefetched(link.href)}
                onTouchStart={() => ensureRoutePrefetched(link.href)}
                aria-current={active ? 'page' : undefined}
                className={`relative whitespace-nowrap shrink-0 px-2.5 lg:px-3.5 py-1.5 rounded-[50px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A84A24] ${
                  overHero
                    ? active
                      ? 'text-[#141516]'
                      : 'text-white/90 hover:text-white'
                    : active
                      ? 'text-white'
                      : 'text-[#585A5E] hover:text-[#141516]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={shouldReduceMotion ? undefined : 'header-active-pill'}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`absolute inset-0 rounded-[50px] -z-0 ${
                      overHero ? 'bg-white' : 'bg-[#141516]'
                    }`}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <motion.div
            className="hidden sm:inline-flex"
            whileHover={shouldReduceMotion ? undefined : { y: -2, scale: 1.03 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          >
            <Link
              href="/contact"
              prefetch={true}
              onMouseEnter={() => ensureRoutePrefetched('/contact')}
              onTouchStart={() => ensureRoutePrefetched('/contact')}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-[50px] text-xs font-semibold tracking-[0.06em] uppercase whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A84A24] ${
                overHero
                  ? 'bg-[#A84A24] text-white hover:bg-white hover:text-[#141516]'
                  : 'bg-[#141516] text-white hover:bg-[#A84A24]'
              }`}
            >
              <span>Contact</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </motion.div>

          <motion.button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
            className={`md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[50px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A84A24] ${
              overHero
                ? 'bg-black/35 border border-white/20 text-white hover:bg-white/15'
                : 'bg-white border border-black/10 text-[#141516] hover:bg-black/5'
            }`}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </motion.button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-[#F7F6F3] text-[#141516] border-b border-black/10 px-6 py-8"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-black/10">
              {[...NAV_LINKS, ...MOBILE_EXTRA_LINKS].map((item, idx) => {
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.025, duration: 0.2 }}
                  >
                    <Link
                      href={item.href}
                      prefetch={true}
                      onClick={() => setMobileOpen(false)}
                      className={`py-3.5 flex items-center justify-between text-lg font-display tracking-wide ${
                        active ? 'text-[#A84A24]' : 'text-[#141516]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-4 h-4 opacity-60" aria-hidden="true" />
                    </Link>
                  </motion.div>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
