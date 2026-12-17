'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import {
  AnimatePresence,
  type MotionValue,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  AmbientArchitecturalOrbs,
  ArchitecturalImage,
  ArchitecturalMarquee,
  ArchitecturalPatternLayer,
  ArchitecturalRule,
  BlurFocusReveal,
  ClipImageFrame,
  FloatingArchitecturalAccent,
  FloatingOrbitalBadge,
  MaskHeadline,
  MotionActionButton,
  MotionActionLink,
  MotionButtonGroup,
  ParallaxArchitecturalPlate,
  ScrollCardReveal,
  ScrollTextDrift,
  ScrollTimelineRail,
  ScrollZoomImageFrame,
  SideTextReveal,
  StaggeredTextReveal,
  SubtleRainAtmosphere,
} from './MotionPrimitives';
import { formatPropertyPrice } from '../src/lib/property-utils';

export interface HomePropertyItem {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  listingType: string;
  propertyType: string;
  status: string;
  price: number;
  currency: string;
  location: string;
  bedrooms: number;
  bathrooms: number;
  areaSqm: number;
  heroImage: string;
  categoryName: string;
}

export interface HomeCategoryItem {
  id: number;
  slug: string;
  name: string;
  description: string;
}

export interface HomeProjectItem {
  id: number;
  slug: string;
  title: string;
  location: string;
  category: string;
  completionStatus: string;
  completionYear: string;
  totalUnits: number;
  heroImage: string;
  summary: string;
}

export interface HomeArticleItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  coverImage: string;
  readTimeMinutes: number;
  publishedAt: string;
}

interface HomeClientProps {
  properties: HomePropertyItem[];
  categories: HomeCategoryItem[];
  projects: HomeProjectItem[];
  articles: HomeArticleItem[];
}

const CATEGORY_PREVIEW_IMAGES: Record<string, string> = {
  'architectural-villas': '/images/villa_courtyard_exterior_1795982612093.jpg',
  'urban-penthouses': '/images/penthouse_living_interior_1795982612860.jpg',
  'private-estates': '/images/pavilion_glass_estate_1795982612229.jpg',
  'boutique-developments': '/images/architectural_development_aerial_1795982612727.jpg',
};

const PRACTICE_PILLARS = [
  {
    index: '01',
    title: 'Architectural Due Diligence',
    body: 'Every residence is evaluated beyond surface finishes—examining natural daylight orientation, structural craft, acoustic isolation, and material longevity.',
  },
  {
    index: '02',
    title: 'Discreet Representation',
    body: 'Private acquisitions and off-market placements handled with quiet confidentiality for international buyers, family offices, and property owners.',
  },
  {
    index: '03',
    title: 'Development Curation',
    body: 'We partner selectively with architects and residential builders to position low-density projects grounded in spatial restraint.',
  },
  {
    index: '04',
    title: 'Direct Principal Access',
    body: 'From initial architectural briefing through closing and ongoing asset stewardship, clients work directly with senior DEMAHOP advisors.',
  },
];

const MARQUEE_ITEMS = [
  'Architectural Residences',
  'Cantilevered Concrete',
  'Natural Travertine',
  'Private Estates',
  'Daylight Orientation',
  'Boutique Developments',
  'DEMAHOP Advisory',
];

const HERO_TYPEWRITER_PHRASES = [
  'Cantilevered Concrete & Natural Light',
  'Private Estates & Urban Penthouses',
  'Architectural Due Diligence & Curation',
  'Boutique Developments Built to Endure',
  'Discreet Representation & Private Viewings',
];

function HeroTypewriterLine() {
  const shouldReduceMotion = useReducedMotion();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState(
    HERO_TYPEWRITER_PHRASES[0].length
  );
  const [mode, setMode] = useState<'pausing' | 'deleting' | 'typing'>('pausing');

  useEffect(() => {
    if (shouldReduceMotion) return;

    const currentPhrase = HERO_TYPEWRITER_PHRASES[phraseIndex];

    if (mode === 'typing') {
      if (charCount < currentPhrase.length) {
        const t = setTimeout(() => setCharCount((c) => c + 1), 46);
        return () => clearTimeout(t);
      }
      const hold = setTimeout(() => setMode('pausing'), 1950);
      return () => clearTimeout(hold);
    }

    if (mode === 'pausing') {
      const pause = setTimeout(() => setMode('deleting'), 1800);
      return () => clearTimeout(pause);
    }

    // Deleting phase
    if (charCount > 0) {
      const del = setTimeout(() => setCharCount((c) => c - 1), 26);
      return () => clearTimeout(del);
    }

    const switchTimer = setTimeout(() => {
      setPhraseIndex((prev) => (prev + 1) % HERO_TYPEWRITER_PHRASES.length);
      setMode('typing');
    }, 240);
    return () => clearTimeout(switchTimer);
  }, [charCount, mode, phraseIndex, shouldReduceMotion]);

  const displayedText = shouldReduceMotion
    ? HERO_TYPEWRITER_PHRASES[0]
    : HERO_TYPEWRITER_PHRASES[phraseIndex].slice(0, charCount);

  return (
    <div className="min-h-[28px] sm:min-h-[32px] flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="w-1.5 h-1.5 rounded-full bg-[#F3B093] shrink-0"
      />
      <span className="sr-only">
        DEMAHOP specializes in architectural residences, private estates, urban
        penthouses, boutique developments, and discreet representation.
      </span>
      <p
        aria-hidden="true"
        className="hero-subtext-shadow font-mono-tabular text-xs sm:text-[13px] font-medium uppercase tracking-[0.16em] text-[#F3B093] inline-flex items-center"
      >
        <span>{displayedText}</span>
        {!shouldReduceMotion && (
          <span className="ml-1 inline-block w-[2px] h-[1.05em] bg-[#F3B093] animate-pulse align-middle" />
        )}
      </p>
    </div>
  );
}

function HorizontalResidenceCard({
  property,
  index,
  total,
  progress,
}: {
  property: HomePropertyItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const denom = Math.max(1, total - 1);
  const center = index / denom;
  const spread = 1.15 / Math.max(2, denom);

  const scale = useTransform(
    progress,
    [Math.max(0, center - spread), center, Math.min(1, center + spread)],
    [index === 0 ? 1 : 0.94, 1, 0.96]
  );
  const opacity = useTransform(
    progress,
    [Math.max(0, center - spread * 1.25), center, Math.min(1, center + spread * 1.25)],
    [index === 0 ? 1 : 0.72, 1, 0.84]
  );

  return (
    <motion.div
      style={{ scale, opacity }}
      className="shrink-0 w-[82vw] sm:w-[410px] lg:w-[436px] will-change-transform"
    >
      <Link
        href={`/properties/${property.slug}`}
        prefetch={true}
        className="group block bg-[#F7F6F3]/85 hover:bg-white border border-black/10 hover:border-[#A84A24]/45 rounded-[50px] p-3.5 sm:p-4 transition-all duration-300 hover:shadow-[0_22px_48px_rgba(20,21,22,0.1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A84A24]"
      >
        <div className="relative overflow-hidden rounded-[42px] bg-[#ECEAE4] aspect-[16/10] w-full">
          <ArchitecturalImage
            src={property.heroImage}
            alt={property.title}
            sizes="(max-width: 640px) 82vw, 436px"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
          <span className="absolute top-3.5 left-3.5 px-3.5 py-1.5 rounded-[50px] bg-black/65 backdrop-blur-md text-white text-[11px] font-semibold uppercase tracking-[0.12em]">
            {property.listingType === 'rent' ? 'For Lease' : 'For Sale'} ·{' '}
            {property.status}
          </span>
        </div>

        <div className="px-3 pt-4 pb-2 space-y-2">
          <div className="flex items-center justify-between gap-4 text-xs text-[#585A5E]">
            <span>{property.propertyType}</span>
            <span className="font-mono-tabular font-semibold text-[#141516] text-sm">
              {formatPropertyPrice(
                property.price,
                property.currency,
                property.listingType
              )}
            </span>
          </div>

          <h3 className="font-display text-lg sm:text-[1.32rem] leading-snug text-[#141516] group-hover:text-[#A84A24] transition-colors">
            {property.title}
          </h3>

          <div className="pt-2 border-t border-black/10 flex items-center justify-between gap-3 text-xs text-[#585A5E]">
            <span className="truncate">{property.location}</span>
            <span className="font-mono-tabular whitespace-nowrap shrink-0">
              {property.bedrooms} Bed · {property.bathrooms} Bath ·{' '}
              {property.areaSqm} m²
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function PinnedHorizontalPortfolio({
  properties,
}: {
  properties: HomePropertyItem[];
}) {
  const shouldReduceMotion = useReducedMotion();
  const outerRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [maxOffset, setMaxOffset] = useState(1400);
  const [sectionHeightPx, setSectionHeightPx] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;

    const measure = () => {
      if (!viewportRef.current || !trackRef.current) return;
      const containerW = viewportRef.current.clientWidth;
      const trackW = trackRef.current.scrollWidth;
      const offset = Math.max(0, trackW - containerW);
      const vh = window.innerHeight || 900;
      const scrollTravel = Math.max(Math.round(vh * 0.9), Math.round(offset * 0.95));

      setMaxOffset(offset);
      setSectionHeightPx(vh + scrollTravel);
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener('resize', measure, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [properties.length, shouldReduceMotion]);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 320,
    damping: 36,
    mass: 0.35,
    restDelta: 0.0005,
  });

  const x = useTransform(smoothProgress, [0, 1], [0, -maxOffset]);

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const count = Math.max(1, properties.length);
    const nextIdx = Math.min(count - 1, Math.max(0, Math.round(latest * (count - 1))));
    setActiveIndex(nextIdx);
  });

  const stepCarousel = (direction: 'prev' | 'next') => {
    if (!outerRef.current) return;
    const rect = outerRef.current.getBoundingClientRect();
    const outerTop = rect.top + window.scrollY;
    const scrollableRange = Math.max(1, outerRef.current.offsetHeight - window.innerHeight);
    const currentP = scrollYProgress.get();
    const step = 1 / Math.max(1, properties.length - 1);
    const targetP =
      direction === 'next'
        ? Math.min(1, currentP + step)
        : Math.max(0, currentP - step);

    window.scrollTo({
      top: outerTop + targetP * scrollableRange,
      behavior: 'smooth',
    });
  };

  if (shouldReduceMotion) {
    return (
      <section className="relative bg-white py-20 sm:py-28 border-b border-black/10 overflow-hidden">
        <ArchitecturalPatternLayer variant="dots" />
        <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A84A24]">
                02 · Featured Portfolio
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#141516]">
                Selected Residences
              </h2>
            </div>
            <Link
              href="/properties"
              prefetch={true}
              className="inline-flex items-center gap-2 border border-black/15 px-6 py-3 rounded-[50px] text-xs font-semibold uppercase tracking-[0.1em] text-[#141516] hover:bg-[#141516] hover:text-white transition-colors"
            >
              <span>View All ({properties.length})</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {properties.map((property) => (
              <Link
                key={property.id}
                href={`/properties/${property.slug}`}
                prefetch={true}
                className="group block bg-[#F7F6F3]/80 border border-black/10 rounded-[50px] p-4"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[42px] bg-[#ECEAE4]">
                  <ArchitecturalImage
                    src={property.heroImage}
                    alt={property.title}
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
                <div className="px-3 pt-4 pb-2 space-y-2">
                  <h3 className="font-display text-2xl text-[#141516]">{property.title}</h3>
                  <p className="text-xs text-[#585A5E]">{property.location}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={outerRef}
      id="featured-residences-track"
      style={sectionHeightPx ? { height: `${sectionHeightPx}px` } : { height: '270vh' }}
      className="relative bg-white border-b border-black/10"
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden flex flex-col justify-center pt-20 sm:pt-24 pb-7">
        {/* Selective Textured Backdrop */}
        <ArchitecturalPatternLayer variant="dots" className="opacity-[0.18]" />
        <AmbientArchitecturalOrbs variant="champagne" />

        <div className="relative z-10 max-w-[1380px] w-full mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-9">
            <div className="space-y-2">
              <StaggeredTextReveal immediate>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A84A24]">
                  02 · Featured Portfolio · Scroll to Traverse
                </p>
              </StaggeredTextReveal>
              <MaskHeadline immediate>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#141516]">
                  Selected Residences
                </h2>
              </MaskHeadline>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <span className="hidden md:inline-flex items-center px-4 py-2 rounded-[50px] bg-[#F7F6F3] border border-black/10 font-mono-tabular text-xs font-semibold text-[#141516]">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(properties.length).padStart(2, '0')}
              </span>
              <MotionActionButton
                onClick={() => stepCarousel('prev')}
                aria-label="Step to previous featured residence"
                className="w-10 h-10 sm:w-11 sm:h-11 border border-black/15 bg-white flex items-center justify-center text-[#141516] hover:bg-[#141516] hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </MotionActionButton>
              <MotionActionButton
                onClick={() => stepCarousel('next')}
                aria-label="Step to next featured residence"
                className="w-10 h-10 sm:w-11 sm:h-11 border border-black/15 bg-white flex items-center justify-center text-[#141516] hover:bg-[#141516] hover:text-white transition-colors"
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </MotionActionButton>
              <MotionActionLink
                href="/properties"
                className="inline-flex items-center gap-2 border border-black/15 bg-white px-5 py-2.5 sm:px-6 sm:py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#141516] hover:bg-[#141516] hover:text-white transition-colors whitespace-nowrap"
              >
                <span>View All ({properties.length})</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </MotionActionLink>
            </div>
          </div>

          {/* Horizontal Pinned Viewport Window (No Horizontal Scrollbar) */}
          <div ref={viewportRef} className="relative w-full">
            <motion.div
              ref={trackRef}
              style={{ x }}
              className="flex gap-6 sm:gap-7 w-max pr-4 will-change-transform"
            >
              {properties.map((property, idx) => (
                <HorizontalResidenceCard
                  key={property.id}
                  property={property}
                  index={idx}
                  total={properties.length}
                  progress={smoothProgress}
                />
              ))}
            </motion.div>
          </div>

          {/* Sleek Pinned Scroll Progress Indicator */}
          <div className="mt-6 sm:mt-8 flex items-center gap-4">
            <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.14em] text-[#585A5E] shrink-0">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(properties.length).padStart(2, '0')}
            </span>
            <div className="relative h-[2px] flex-1 bg-black/10 rounded-full overflow-hidden">
              <motion.div
                style={{ scaleX: smoothProgress }}
                className="absolute inset-0 origin-left bg-gradient-to-r from-[#A84A24] via-[#D97A54] to-[#141516]"
              />
            </div>
            <span className="hidden sm:inline text-[11px] uppercase tracking-[0.16em] text-[#76787D] shrink-0">
              Vertical Scroll Advances Portfolio
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomeClientSections({
  properties,
  categories,
  projects,
  articles,
}: HomeClientProps) {
  const shouldReduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const [activeCatIndex, setActiveCatIndex] = useState(0);

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(heroScrollProgress, [0, 1], ['0%', '14%']);
  const heroImageScale = useTransform(heroScrollProgress, [0, 1], [1, 1.09]);
  const heroTextY = useTransform(heroScrollProgress, [0, 1], [0, -54]);
  const heroTextOpacity = useTransform(heroScrollProgress, [0, 0.85], [1, 0.2]);

  const activeCategory = categories[activeCatIndex] ?? categories[0];

  return (
    <>
      {/* 1. FULL-SCREEN EDGE-TO-EDGE ARCHITECTURAL HERO WITH SHARP 0PX EDGES */}
      <section
        ref={heroRef}
        className="relative h-[100dvh] min-h-[680px] w-full flex items-end overflow-hidden bg-[#141516] text-white pt-24 pb-10 sm:pb-14"
      >
        <div className="absolute inset-0 rounded-none overflow-hidden bg-[#141516]">
          <motion.div
            style={
              shouldReduceMotion
                ? undefined
                : { y: heroImageY, scale: heroImageScale }
            }
            initial={shouldReduceMotion ? undefined : { scale: 1.06, opacity: 0.78 }}
            animate={shouldReduceMotion ? undefined : { scale: 1, opacity: 1 }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full h-full rounded-none overflow-hidden"
          >
            <ArchitecturalImage
              src="/images/hero_cantilever_residence_1795982612211.jpg"
              alt="Contemporary cantilevered concrete and glass residence overlooking coastal valley"
              priority
              sharp
              sizes="100vw"
              className="object-cover object-center"
            />
            {/* Balanced overall vignette + localized bottom-left directional scrim for crisp headline legibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0B0C]/85 via-[#0A0B0C]/20 to-[#0A0B0C]/35 rounded-none" />
            <div className="absolute inset-0 bg-gradient-to-tr from-[#0A0B0C]/88 via-[#0A0B0C]/45 to-transparent rounded-none" />
          </motion.div>
        </div>

        <motion.div
          style={
            shouldReduceMotion
              ? undefined
              : { y: heroTextY, opacity: heroTextOpacity }
          }
          className="relative z-10 w-full max-w-[1380px] mx-auto px-7 sm:px-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-5">
              <FloatingOrbitalBadge label="DEMAHOP Advisory · Representative Portfolio" />

              <MaskHeadline immediate delay={0.08}>
                <h1 className="font-display hero-text-shadow text-[clamp(1.95rem,7.5vw,4.7rem)] leading-[1.03] tracking-[-0.03em] font-extrabold text-white max-w-4xl">
                  Architecture Worth{' '}
                  <span className="text-[#F3B093]">Living Inside</span>
                </h1>
              </MaskHeadline>

              <HeroTypewriterLine />

              <StaggeredTextReveal immediate delay={0.16}>
                <p className="hero-subtext-shadow text-base sm:text-lg text-white/95 max-w-xl leading-relaxed font-normal">
                  Curating contemporary residences, private estates, and boutique
                  developments defined by light, proportion, and enduring materiality.
                </p>
              </StaggeredTextReveal>

              <MotionButtonGroup
                immediate
                delay={0.24}
                className="pt-2 flex flex-wrap items-center gap-4"
              >
                <MotionActionLink
                  href="/properties"
                  className="inline-flex items-center gap-2.5 bg-white text-[#141516] hover:bg-[#ECEAE4] px-7 py-4 text-xs font-semibold uppercase tracking-[0.1em] transition-colors whitespace-nowrap shrink-0 shadow-[0_14px_34px_rgba(10,11,12,0.35)]"
                >
                  <span>Explore Residences</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </MotionActionLink>
                <MotionActionLink
                  href="/contact"
                  className="inline-flex items-center gap-2.5 bg-[#141516]/65 backdrop-blur-md border border-white/55 text-white hover:bg-white/20 px-7 py-4 text-xs font-semibold uppercase tracking-[0.1em] transition-colors whitespace-nowrap shrink-0 shadow-[0_10px_28px_rgba(10,11,12,0.28)]"
                >
                  <span>Arrange a Viewing</span>
                </MotionActionLink>
              </MotionButtonGroup>
            </div>

            <div className="lg:col-span-4 flex lg:justify-end items-end">
              <motion.a
                href="#brand-intro"
                whileHover={shouldReduceMotion ? undefined : { y: 3, scale: 1.03 }}
                className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-[50px] bg-[#141516]/65 backdrop-blur-md border border-white/25 text-xs uppercase tracking-[0.16em] text-white/95 hover:text-white transition-colors"
              >
                <span>Scroll to Explore</span>
                <motion.span
                  animate={shouldReduceMotion ? undefined : { y: [0, 5, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <ChevronDown className="w-4 h-4 text-[#F3B093]" aria-hidden="true" />
                </motion.span>
              </motion.a>
            </div>
          </div>
        </motion.div>
      </section>

      {/* KINETIC ARCHITECTURAL TICKER */}
      <ArchitecturalMarquee items={MARQUEE_ITEMS} />

      {/* 2. BRAND INTRODUCTION (ASYMMETRIC EDITORIAL WITH SUBTLE RAIN & SCROLL ORBS) */}
      <section
        id="brand-intro"
        className="relative overflow-hidden bg-[#F7F6F3] py-20 sm:py-28 border-b border-black/10"
      >
        <AmbientArchitecturalOrbs variant="warm" />
        <SubtleRainAtmosphere tone="bronze" />
        <FloatingArchitecturalAccent className="-top-16 right-8 opacity-65" />

        <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <ScrollTextDrift distance={16} className="lg:col-span-5 flex gap-6">
              <ScrollTimelineRail className="hidden sm:block shrink-0 self-stretch my-2" />
              <div className="space-y-6">
                <SideTextReveal direction="left">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A84A24]">
                    01 · Brand Introduction
                  </p>
                </SideTextReveal>
                <MaskHeadline direction="left" delay={0.05}>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.1] text-[#141516]">
                    A home is structural calm, calibrated light, and quiet permanence.
                  </h2>
                </MaskHeadline>
                <BlurFocusReveal direction="left" delay={0.12}>
                  <p className="text-[#585A5E] text-base leading-relaxed">
                    DEMAHOP operates at the intersection of private real estate brokerage
                    and architectural curation. Rather than volume listings, we focus on
                    residences and developments where spatial clarity, honest materials,
                    and site context come together.
                  </p>
                </BlurFocusReveal>
                <MotionButtonGroup delay={0.2} className="pt-2 flex flex-wrap items-center gap-4">
                  <MotionActionLink
                    href="/about"
                    className="inline-flex items-center gap-2 bg-[#141516] text-white hover:bg-[#A84A24] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
                  >
                    <span>Discover Our Practice</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </MotionActionLink>
                  <MotionActionLink
                    href="/services"
                    className="inline-flex items-center gap-2 border border-black/20 bg-white/70 text-[#141516] hover:border-[#141516] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
                  >
                    <span>Advisory Services</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </MotionActionLink>
                </MotionButtonGroup>
              </div>
            </ScrollTextDrift>

            <div className="lg:col-span-7 relative">
              <ClipImageFrame direction="right" delay={0.14} className="aspect-[16/10] w-full bg-[#ECEAE4]">
                <ArchitecturalImage
                  src="/images/penthouse_living_interior_1795982612860.jpg"
                  alt="Double-height penthouse interior with travertine hearth and sunlit glazing"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                />
              </ClipImageFrame>
              <motion.div
                initial={shouldReduceMotion ? undefined : { opacity: 0, y: 12 }}
                whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.6, delay: 0.25 }}
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-[50px] bg-white/90 backdrop-blur-md border border-black/10 shadow-md text-xs font-semibold text-[#141516] absolute bottom-5 left-5"
              >
                <span className="w-2 h-2 rounded-full bg-[#A84A24]" />
                <span>Curated Materiality · Natural Light</span>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PINNED VERTICAL-TO-HORIZONTAL SELECTED RESIDENCES */}
      <PinnedHorizontalPortfolio properties={properties} />

      {/* 4. PROPERTY CATEGORIES (OBSIDIAN INTERACTIVE INDEX) */}
      {categories.length > 0 && (
        <section className="relative overflow-hidden bg-[#141516] text-[#F7F6F3] py-20 sm:py-28">
          <SubtleRainAtmosphere tone="light" className="opacity-35" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -right-24 w-[420px] h-[420px] rounded-full bg-[#A84A24]/18 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-24 w-[380px] h-[380px] rounded-full bg-[#D97A54]/10 blur-[110px]"
          />
          <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
            <div className="mb-12 space-y-3">
              <SideTextReveal direction="left">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D97A54]">
                  03 · Architectural Typologies
                </p>
              </SideTextReveal>
              <MaskHeadline>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white">
                  Explore by Typology
                </h2>
              </MaskHeadline>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 divide-y divide-white/15 border-t border-b border-white/15">
                {categories.map((cat, idx) => {
                  const isActive = idx === activeCatIndex;
                  return (
                    <motion.div
                      key={cat.id}
                      onMouseEnter={() => setActiveCatIndex(idx)}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: false, amount: 0.08 }}
                      transition={{ duration: 0.48, delay: idx * 0.05 }}
                      className="py-5 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveCatIndex(idx)}
                        className="w-full text-left flex items-baseline justify-between gap-4 px-5 py-2.5 rounded-[50px] hover:bg-white/5 group relative overflow-hidden"
                      >
                        {isActive && (
                          <motion.span
                            layoutId={shouldReduceMotion ? undefined : 'typology-active-indicator'}
                            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                            className="absolute inset-0 rounded-[50px] bg-white/[0.06] border border-white/12 pointer-events-none"
                          />
                        )}
                        <div className="relative z-10 flex items-baseline gap-5">
                          <span
                            className={`font-mono-tabular text-xs transition-colors ${
                              isActive ? 'text-[#D97A54]' : 'text-[#8E9298]'
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <span
                            className={`font-display text-2xl sm:text-3xl transition-colors ${
                              isActive
                                ? 'text-white'
                                : 'text-[#9CA0A6] group-hover:text-white'
                            }`}
                          >
                            {cat.name}
                          </span>
                        </div>
                        <ArrowRight
                          className={`relative z-10 w-4 h-4 transition-transform ${
                            isActive
                              ? 'text-[#D97A54] translate-x-1'
                              : 'text-white/40'
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isActive && (
                          <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                            className="pl-12 pt-3 space-y-3"
                          >
                            <p className="text-sm text-[#B4B6BA] max-w-md leading-relaxed">
                              {cat.description}
                            </p>
                            <MotionActionLink
                              href={`/properties?category=${cat.slug}`}
                              className="inline-flex items-center gap-2 border border-white/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#E69D7E] hover:bg-[#A84A24] hover:border-[#A84A24] hover:text-white transition-colors"
                            >
                              <span>Browse {cat.name}</span>
                              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </MotionActionLink>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>

              <div className="lg:col-span-6">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[50px] bg-[#222426]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeCategory?.slug}
                      initial={{ opacity: 0.3, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.3, scale: 0.98 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 rounded-[50px] overflow-hidden"
                    >
                      <ArchitecturalImage
                        src={
                          CATEGORY_PREVIEW_IMAGES[activeCategory?.slug] ??
                          '/images/villa_courtyard_exterior_1795982612093.jpg'
                        }
                        alt={activeCategory?.name ?? 'Architectural typology'}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                      />
                    </motion.div>
                  </AnimatePresence>
                  <div className="absolute bottom-5 left-5 z-10 px-5 py-2 rounded-[50px] bg-black/65 backdrop-blur-md border border-white/15 text-xs font-semibold text-white">
                    0{activeCatIndex + 1} · {activeCategory?.name}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. SIGNATURE DEVELOPMENTS / PROJECTS (GRID TEXTURE + FLOATING RING + STONE ORBS) */}
      {projects.length > 0 && (
        <section className="relative overflow-hidden bg-[#F7F6F3] py-20 sm:py-28 border-b border-black/10">
          <ArchitecturalPatternLayer variant="grid" />
          <AmbientArchitecturalOrbs variant="stone" />
          <FloatingArchitecturalAccent className="-bottom-20 -left-16 opacity-60" />

          <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
              <div className="space-y-3">
                <SideTextReveal direction="left">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A84A24]">
                    04 · Signature Developments
                  </p>
                </SideTextReveal>
                <MaskHeadline>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#141516]">
                    Architectural Projects
                  </h2>
                </MaskHeadline>
              </div>
              <MotionActionLink
                href="/projects"
                className="inline-flex items-center gap-2 border border-black/20 bg-white/75 px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#141516] hover:bg-[#141516] hover:text-white transition-colors"
              >
                <span>All Developments</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </MotionActionLink>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {projects[0] && (
                <ScrollCardReveal direction="left" className="lg:col-span-7 flex">
                  <Link
                    href={`/projects/${projects[0].slug}`}
                    prefetch={true}
                    className="group flex flex-col justify-between bg-white border border-black/10 hover:border-[#A84A24]/40 rounded-[50px] p-4 sm:p-5 w-full transition-all duration-300 hover:shadow-[0_18px_40px_rgba(20,21,22,0.08)]"
                  >
                    <ClipImageFrame direction="left" className="aspect-[16/10] w-full bg-[#ECEAE4]">
                      <ArchitecturalImage
                        src={projects[0].heroImage}
                        alt={projects[0].title}
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </ClipImageFrame>
                    <div className="p-4 sm:p-6 space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#585A5E]">
                        <span className="px-3 py-1 rounded-[50px] bg-[#ECEAE4] text-[#141516] font-medium">
                          {projects[0].category}
                        </span>
                        <span>{projects[0].completionStatus}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {projects[0].totalUnits} Residences
                        </span>
                      </div>
                      <h3 className="font-display text-2xl sm:text-3xl text-[#141516] group-hover:text-[#A84A24] transition-colors">
                        {projects[0].title}
                      </h3>
                      <p className="text-sm text-[#585A5E] leading-relaxed max-w-xl">
                        {projects[0].summary}
                      </p>
                    </div>
                  </Link>
                </ScrollCardReveal>
              )}

              <div className="lg:col-span-5 flex flex-col gap-8">
                {projects.slice(1, 3).map((project, idx) => (
                  <ScrollCardReveal
                    key={project.id}
                    direction="right"
                    delay={0.12 + idx * 0.08}
                    className="flex-1 flex"
                  >
                    <Link
                      href={`/projects/${project.slug}`}
                      prefetch={true}
                      className="group flex-1 bg-white border border-black/10 hover:border-[#A84A24]/40 rounded-[50px] p-4 flex flex-col justify-between w-full transition-all duration-300 hover:shadow-[0_18px_40px_rgba(20,21,22,0.08)]"
                    >
                      <ScrollZoomImageFrame direction="right" className="aspect-[16/9] w-full bg-[#ECEAE4]">
                        <ArchitecturalImage
                          src={project.heroImage}
                          alt={project.title}
                          sizes="(max-width: 1024px) 100vw, 40vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                      </ScrollZoomImageFrame>
                      <div className="p-4 space-y-2">
                        <div className="flex items-center gap-2 text-xs text-[#585A5E]">
                          <span>{project.location}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.completionStatus}</span>
                        </div>
                        <h3 className="font-display text-xl sm:text-2xl text-[#141516] group-hover:text-[#A84A24] transition-colors">
                          {project.title}
                        </h3>
                        <p className="text-sm text-[#585A5E] line-clamp-2">
                          {project.summary}
                        </p>
                      </div>
                    </Link>
                  </ScrollCardReveal>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. WHY CHOOSE DEMAHOP (ELEVATION PATTERN + BLURRED SCROLL ORBS + BLUR FOCUS) */}
      <section className="relative overflow-hidden bg-white py-20 sm:py-28 border-b border-black/10">
        <ArchitecturalPatternLayer variant="elevation" />
        <AmbientArchitecturalOrbs variant="warm" />

        <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <ScrollTextDrift distance={14} className="lg:col-span-4 space-y-4">
              <SideTextReveal direction="left">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A84A24]">
                  05 · Working Approach
                </p>
              </SideTextReveal>
              <MaskHeadline>
                <h2 className="font-display text-3xl sm:text-4xl text-[#141516]">
                  Why Discerning Buyers Partner with DEMAHOP
                </h2>
              </MaskHeadline>
              <BlurFocusReveal delay={0.1}>
                <p className="text-sm text-[#585A5E] leading-relaxed">
                  Every mandate is guided by architectural literacy, thorough market
                  analysis, and direct senior advisor accountability.
                </p>
              </BlurFocusReveal>
            </ScrollTextDrift>

            <div className="lg:col-span-8 flex gap-6">
              <ScrollTimelineRail className="hidden sm:block shrink-0 my-1" />
              <div className="flex-1">
                <ArchitecturalRule className="mb-8" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
                  {PRACTICE_PILLARS.map((pillar, idx) => (
                    <BlurFocusReveal
                      key={pillar.index}
                      delay={idx * 0.08}
                      className="space-y-3 p-6 rounded-[36px] bg-[#F7F6F3]/85 backdrop-blur-xs hover:bg-[#ECEAE4]/85 border border-black/10 transition-colors"
                    >
                      <span className="inline-flex items-center justify-center px-3 py-1 rounded-[50px] bg-white border border-black/10 font-mono-tabular text-xs font-semibold text-[#A84A24]">
                        {pillar.index}
                      </span>
                      <h3 className="font-display text-xl sm:text-2xl text-[#141516]">
                        {pillar.title}
                      </h3>
                      <p className="text-sm text-[#585A5E] leading-relaxed">
                        {pillar.body}
                      </p>
                    </BlurFocusReveal>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. INSIGHTS / JOURNAL (ATMOSPHERIC RAIN DRIFT + CHAMPAGNE ORB) */}
      {articles.length > 0 && (
        <section className="relative overflow-hidden bg-[#F7F6F3] py-20 sm:py-28">
          <AmbientArchitecturalOrbs variant="champagne" />
          <SubtleRainAtmosphere tone="warm" />

          <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
              <div className="space-y-3">
                <SideTextReveal direction="left">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A84A24]">
                    06 · Journal &amp; Perspectives
                  </p>
                </SideTextReveal>
                <MaskHeadline>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#141516]">
                    Architectural Insights
                  </h2>
                </MaskHeadline>
              </div>
              <MotionActionLink
                href="/insights"
                className="inline-flex items-center gap-2 border border-black/20 bg-white/75 px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#141516] hover:bg-[#141516] hover:text-white transition-colors"
              >
                <span>Read Journal</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </MotionActionLink>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {articles[0] && (
                <ScrollCardReveal direction="left" className="lg:col-span-7">
                  <Link href={`/insights/${articles[0].slug}`} prefetch={true} className="group block">
                    <ScrollZoomImageFrame direction="left" className="aspect-[16/10] w-full bg-[#ECEAE4]">
                      <ArchitecturalImage
                        src={articles[0].coverImage}
                        alt={articles[0].title}
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </ScrollZoomImageFrame>
                    <div className="pt-5 space-y-2.5">
                      <div className="flex items-center gap-2 text-xs text-[#585A5E]">
                        <span className="px-3 py-1 rounded-[50px] bg-white border border-black/10 text-[#A84A24] font-medium">
                          {articles[0].category}
                        </span>
                        <span>{articles[0].readTimeMinutes} min read</span>
                        <span aria-hidden="true">·</span>
                        <span>{articles[0].publishedAt}</span>
                      </div>
                      <h3 className="font-display text-2xl sm:text-3xl text-[#141516] group-hover:text-[#A84A24] transition-colors">
                        {articles[0].title}
                      </h3>
                      <p className="text-sm text-[#585A5E] leading-relaxed max-w-2xl">
                        {articles[0].excerpt}
                      </p>
                    </div>
                  </Link>
                </ScrollCardReveal>
              )}

              <div className="lg:col-span-5 divide-y divide-black/10 border-t border-b border-black/10">
                {articles.slice(1).map((article, idx) => (
                  <BlurFocusReveal key={article.id} direction="right" delay={0.1 + idx * 0.08}>
                    <Link
                      href={`/insights/${article.slug}`}
                      prefetch={true}
                      className="group py-7 block space-y-2.5 hover:pl-2 transition-all duration-300"
                    >
                      <div className="flex items-center gap-2 text-xs text-[#585A5E]">
                        <span className="text-[#A84A24] font-medium">{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readTimeMinutes} min read</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.publishedAt}</span>
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl text-[#141516] group-hover:text-[#A84A24] transition-colors">
                        {article.title}
                      </h3>
                      <p className="text-sm text-[#585A5E] leading-relaxed">
                        {article.excerpt}
                      </p>
                    </Link>
                  </BlurFocusReveal>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8. PARALLAX CONTACT CTA */}
      <section className="relative py-6 px-3 sm:px-6 bg-[#F7F6F3]">
        <div className="relative h-[540px] sm:h-[600px] w-full overflow-hidden rounded-[50px] bg-[#141516] text-white flex items-center">
          <div className="absolute inset-0 rounded-[50px] overflow-hidden">
            <ParallaxArchitecturalPlate className="w-full h-full">
              <ArchitecturalImage
                src="/images/pavilion_glass_estate_1795982612229.jpg"
                alt="Limestone and glass residential pavilion at golden hour"
                sizes="100vw"
              />
            </ParallaxArchitecturalPlate>
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/35 rounded-[50px]" />
          </div>

          <div className="relative z-10 max-w-[1380px] w-full mx-auto px-7 sm:px-12">
            <div className="max-w-xl space-y-5">
              <FloatingOrbitalBadge label="Private Advisory & Viewings" />
              <MaskHeadline>
                <h2 className="font-display text-3xl sm:text-5xl leading-[1.08] text-white">
                  Begin a Private Conversation with DEMAHOP
                </h2>
              </MaskHeadline>
              <StaggeredTextReveal delay={0.1}>
                <p className="text-base text-white/85 leading-relaxed">
                  Whether acquiring an architectural residence, positioning a boutique
                  development, or requesting private portfolio access, our advisors are
                  ready to assist.
                </p>
              </StaggeredTextReveal>
              <MotionButtonGroup delay={0.18} className="pt-2">
                <MotionActionLink
                  href="/contact"
                  className="inline-flex items-center gap-2.5 bg-[#A84A24] hover:bg-[#8C3B1A] text-white px-7 py-4 text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
                >
                  <span>Schedule Private Consultation</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </MotionActionLink>
              </MotionButtonGroup>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
