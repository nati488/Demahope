import Link from 'next/link';
import {
  ArrowUpRight,
  Compass,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
} from 'lucide-react';
import {
  ArchitecturalRule,
  MotionActionLink,
  StaggeredTextReveal,
} from './MotionPrimitives';

const FOOTER_NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/properties', label: 'Properties' },
  { href: '/projects', label: 'Projects' },
  { href: '/services', label: 'Services' },
  { href: '/about', label: 'About' },
  { href: '/insights', label: 'Journal' },
  { href: '/team', label: 'Team' },
  { href: '/contact', label: 'Contact' },
  { href: '/admin', label: 'Admin' },
];

const PORTFOLIO_TYPES = [
  { href: '/properties', label: 'All Curated Residences' },
  { href: '/properties?listingType=sale', label: 'Residences for Acquisition' },
  { href: '/properties?listingType=rent', label: 'Private Architectural Leases' },
  { href: '/projects', label: 'Boutique Developments' },
];

const SOCIAL_LINKS = [
  {
    label: 'Instagram',
    href: 'https://instagram.com',
    icon: Instagram,
    external: true,
  },
  {
    label: 'LinkedIn',
    href: 'https://linkedin.com',
    icon: Linkedin,
    external: true,
  },
  {
    label: 'Global Portfolio',
    href: '/properties',
    icon: Globe,
    external: false,
  },
  {
    label: 'Direct Advisory Email',
    href: 'mailto:advisory@demahop.example',
    icon: Mail,
    external: false,
  },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-[#141516] text-[#ECEAE4] border-t border-white/10">
      {/* Subtle Architectural Blueprint Grid & Radial Warm Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.45) 1px, transparent 1px)',
          backgroundSize: '84px 84px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-[-10%] w-[520px] h-[520px] rounded-full bg-[#A84A24]/18 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 left-[-8%] w-[420px] h-[420px] rounded-full bg-[#D97A54]/10 blur-[110px]"
      />

      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8 pt-20 pb-12 space-y-14">
        {/* Top Editorial Band */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <StaggeredTextReveal className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-[50px] bg-white/[0.05] border border-white/12 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E69D7E]">
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Architectural Real Estate Advisory</span>
            </div>

            <Link
              href="/"
              className="block font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[0.14em] text-white hover:text-[#E69D7E] transition-colors w-fit"
            >
              DEMAHOP
            </Link>

            <p className="text-sm sm:text-base leading-relaxed text-[#B4B6BA] max-w-xl">
              Representing residences of enduring architectural clarity, calibrated
              natural light, and quiet materiality across select international markets.
            </p>
          </StaggeredTextReveal>

          <StaggeredTextReveal
            delay={0.08}
            className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-end gap-4"
          >
            <MotionActionLink
              href="/contact"
              className="inline-flex items-center gap-2.5 bg-[#A84A24] hover:bg-white text-white hover:text-[#141516] px-7 py-4 rounded-[50px] text-xs font-semibold uppercase tracking-[0.12em] transition-colors shadow-[0_14px_34px_rgba(168,74,36,0.28)]"
            >
              <span>Arrange Private Consultation</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </MotionActionLink>
            <a
              href="mailto:advisory@demahop.example"
              className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.06em] text-[#D6D4CE] hover:text-[#E69D7E] transition-colors px-1"
            >
              <Mail className="w-3.5 h-3.5 text-[#D97A54]" aria-hidden="true" />
              <span>advisory@demahop.example</span>
            </a>
          </StaggeredTextReveal>
        </div>

        {/* Single Horizontal Navigation Strip */}
        <div className="space-y-6">
          <ArchitecturalRule className="bg-white/12" />
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-1"
          >
            <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
              {FOOTER_NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className="editorial-underline font-body text-xs sm:text-sm font-medium tracking-[0.04em] text-[#D6D4CE] hover:text-white transition-colors whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <span className="font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-[#8E9298]">
              Curated Portfolio · Est. Practice
            </span>
          </nav>
          <ArchitecturalRule className="bg-white/12" />
        </div>

        {/* Lower Structured Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-4">
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D97A54]">
              Curated Typologies
            </p>
            <ul className="space-y-2.5 text-sm text-[#D6D4CE]">
              {PORTFOLIO_TYPES.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-2 hover:text-white hover:translate-x-1 transition-all duration-200"
                  >
                    <span className="w-1 h-1 rounded-full bg-[#A84A24]" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D97A54]">
              Advisory Desk
            </p>
            <div className="space-y-2.5 text-sm text-[#B4B6BA] leading-relaxed">
              <p className="flex items-start gap-2.5 text-[#ECEAE4]">
                <MapPin
                  className="w-4 h-4 text-[#D97A54] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Primary Studio Address (Placeholder) — configurable via verified
                  brand credentials.
                </span>
              </p>
              <p className="text-xs text-[#8E9298] pl-6.5">
                Private architectural viewings arranged strictly by confirmed
                appointment.
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4 lg:flex lg:flex-col lg:items-end">
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D97A54]">
              Connect &amp; Channels
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;
                if (social.external) {
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="w-11 h-11 rounded-[50px] bg-white/[0.06] border border-white/15 flex items-center justify-center text-[#ECEAE4] hover:bg-[#A84A24] hover:border-[#A84A24] hover:text-white hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </a>
                  );
                }
                return (
                  <Link
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="w-11 h-11 rounded-[50px] bg-white/[0.06] border border-white/15 flex items-center justify-center text-[#ECEAE4] hover:bg-[#A84A24] hover:border-[#A84A24] hover:text-white hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
            <p className="text-xs text-[#8E9298] lg:text-right max-w-xs leading-relaxed">
              Discreet acquisitions, developer partnerships, and bespoke residential
              stewardship.
            </p>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#8E9298] sm:pr-24">
          <p>© {year} DEMAHOP Real Estate Advisory. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/contact" className="hover:text-white transition-colors">
              Private Inquiries
            </Link>
            <Link href="/services" className="hover:text-white transition-colors">
              Advisory Scope
            </Link>
            <Link href="/sitemap.xml" className="hover:text-white transition-colors">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
