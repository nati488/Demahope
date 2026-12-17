'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const CONSTRUCTION_DURATION_MS = 2500;
let startupIntroHandled = false;

function BrandLoaderContent() {
  const shouldReduceMotion = useReducedMotion();
  const searchParams = useSearchParams();
  const [skippedOnMount] = useState(
    () =>
      startupIntroHandled ||
      searchParams.get('autostart') === '1' ||
      Boolean(shouldReduceMotion)
  );

  const [visible, setVisible] = useState(() => !skippedOnMount);
  const [phase, setPhase] = useState<'building' | 'wordmark'>('building');

  useEffect(() => {
    startupIntroHandled = true;
    if (skippedOnMount) {
      return;
    }

    const wordmarkTimer = setTimeout(() => {
      setPhase('wordmark');
    }, 1000);

    const completeTimer = setTimeout(() => {
      setVisible(false);
    }, CONSTRUCTION_DURATION_MS);

    return () => {
      clearTimeout(wordmarkTimer);
      clearTimeout(completeTimer);
    };
  }, [skippedOnMount]);

  if (skippedOnMount) {
    return null;
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="demahop-architectural-loader"
          initial={{ opacity: 1 }}
          exit={{ y: '-100%', opacity: 0.98 }}
          transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#141516] text-[#F7F6F3] px-6 py-8 sm:px-12 sm:py-10 overflow-hidden select-none"
          aria-hidden="true"
        >
          {/* Subtle Architectural Blueprint Grid & Warm Radial Glow */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.055]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />
          <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[#A84A24]/25 blur-[130px]" />

          {/* Top Bar */}
          <div className="relative z-10 flex items-center justify-between text-[11px] font-medium tracking-[0.22em] uppercase text-[#9CA0A6]">
            <span>Structural Elevation</span>
            <span className="font-mono-tabular text-[#D97A54]">
              {phase === 'building' ? 'Phase 01 · Assembly' : 'Phase 02 · DEMAHOP'}
            </span>
          </div>

          {/* Centerpiece: Compositor-Driven Architectural Building Construction + Wordmark */}
          <div className="relative z-10 my-auto flex flex-col items-center justify-center">
            <div className="w-full max-w-[330px] sm:max-w-[420px]">
              <svg
                viewBox="0 0 420 220"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto overflow-visible"
              >
                <defs>
                  <linearGradient id="warmInteriorGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F3B093" stopOpacity="0.72" />
                    <stop offset="100%" stopColor="#A84A24" stopOpacity="0.18" />
                  </linearGradient>
                  <linearGradient id="glassPane" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.05" />
                  </linearGradient>
                </defs>

                {/* Ground Foundation Datum Line */}
                <path
                  d="M 24 190 L 396 190"
                  stroke="rgba(247,246,243,0.56)"
                  strokeWidth="1.25"
                  strokeDasharray="400"
                  style={{
                    animation:
                      'demahop-draw-stroke 0.34s cubic-bezier(0.16, 1, 0.3, 1) 0.02s both',
                  }}
                />

                {/* Concrete Foundation Plinth */}
                <rect
                  x="64"
                  y="180"
                  width="292"
                  height="10"
                  fill="#26282B"
                  stroke="rgba(247,246,243,0.4)"
                  strokeWidth="1"
                  style={{
                    transformOrigin: '210px 190px',
                    animation:
                      'demahop-scale-x 0.32s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both',
                  }}
                />

                {/* Vertical Structural Steel Columns rising floor-by-floor */}
                {[
                  { d: 'M 92 180 L 92 84', delay: '0.18s' },
                  { d: 'M 168 180 L 168 46', delay: '0.23s' },
                  { d: 'M 252 180 L 252 46', delay: '0.28s' },
                  { d: 'M 326 180 L 326 84', delay: '0.33s' },
                ].map((col, idx) => (
                  <path
                    key={idx}
                    d={col.d}
                    stroke="rgba(247,246,243,0.72)"
                    strokeWidth="1.5"
                    strokeDasharray="400"
                    style={{
                      animation: `demahop-draw-stroke 0.42s cubic-bezier(0.16, 1, 0.3, 1) ${col.delay} both`,
                    }}
                  />
                ))}

                {/* Level 1: Ground Pavilion Volume */}
                <rect
                  x="84"
                  y="136"
                  width="252"
                  height="44"
                  fill="url(#glassPane)"
                  stroke="rgba(247,246,243,0.5)"
                  strokeWidth="1"
                  style={{
                    transformOrigin: '210px 180px',
                    animation:
                      'demahop-scale-y 0.32s cubic-bezier(0.16, 1, 0.3, 1) 0.32s both',
                  }}
                />

                {/* Level 2: Cantilevered Concrete Floor Slab */}
                <rect
                  x="52"
                  y="128"
                  width="304"
                  height="8"
                  fill="#ECEAE4"
                  style={{
                    transformOrigin: '52px 132px',
                    animation:
                      'demahop-scale-x 0.34s cubic-bezier(0.16, 1, 0.3, 1) 0.46s both',
                  }}
                />

                {/* Level 2: Cantilevered Living Gallery */}
                <rect
                  x="76"
                  y="84"
                  width="244"
                  height="44"
                  fill="url(#glassPane)"
                  stroke="rgba(247,246,243,0.56)"
                  strokeWidth="1"
                  style={{
                    transformOrigin: '198px 128px',
                    animation:
                      'demahop-scale-y 0.32s cubic-bezier(0.16, 1, 0.3, 1) 0.56s both',
                  }}
                />

                {/* Level 3: Asymmetric Upper Slab */}
                <rect
                  x="118"
                  y="76"
                  width="224"
                  height="8"
                  fill="#ECEAE4"
                  style={{
                    transformOrigin: '342px 80px',
                    animation:
                      'demahop-scale-x 0.34s cubic-bezier(0.16, 1, 0.3, 1) 0.68s both',
                  }}
                />

                {/* Level 3: Upper Penthouse Pavilion */}
                <rect
                  x="146"
                  y="38"
                  width="156"
                  height="38"
                  fill="url(#glassPane)"
                  stroke="rgba(247,246,243,0.6)"
                  strokeWidth="1"
                  style={{
                    transformOrigin: '224px 76px',
                    animation:
                      'demahop-scale-y 0.3s cubic-bezier(0.16, 1, 0.3, 1) 0.78s both',
                  }}
                />

                {/* Level 4: Cantilevered Roof Canopy */}
                <rect
                  x="130"
                  y="30"
                  width="196"
                  height="8"
                  fill="#D97A54"
                  style={{
                    transformOrigin: '130px 34px',
                    animation:
                      'demahop-scale-x 0.32s cubic-bezier(0.16, 1, 0.3, 1) 0.88s both',
                  }}
                />

                {/* Warm Architectural Interior Lighting Details */}
                <rect
                  x="96"
                  y="142"
                  width="64"
                  height="34"
                  fill="url(#warmInteriorGlow)"
                  style={{
                    animation: 'demahop-fade-in 0.38s ease-out 0.92s both',
                  }}
                />
                <rect
                  x="182"
                  y="90"
                  width="112"
                  height="34"
                  fill="url(#warmInteriorGlow)"
                  style={{
                    animation: 'demahop-fade-in 0.38s ease-out 0.98s both',
                  }}
                />
                <rect
                  x="156"
                  y="44"
                  width="74"
                  height="28"
                  fill="url(#warmInteriorGlow)"
                  style={{
                    animation: 'demahop-fade-in 0.38s ease-out 1.04s both',
                  }}
                />

                {/* Fine Window Mullions & Architectural Drafting Dimension */}
                {[
                  'M 128 136 L 128 180',
                  'M 210 136 L 210 180',
                  'M 294 136 L 294 180',
                ].map((d, idx) => (
                  <path
                    key={idx}
                    d={d}
                    stroke="rgba(247,246,243,0.42)"
                    strokeWidth="0.9"
                    strokeDasharray="400"
                    style={{
                      animation: `demahop-draw-stroke 0.25s ease-out ${0.84 + idx * 0.04}s both`,
                    }}
                  />
                ))}
                <path
                  d="M 364 30 L 364 190"
                  stroke="rgba(217,122,84,0.52)"
                  strokeWidth="0.9"
                  strokeDasharray="3 3"
                  style={{
                    animation: 'demahop-fade-in 0.35s ease-out 0.92s both',
                  }}
                />
                <text
                  x="372"
                  y="38"
                  fill="#D97A54"
                  fontSize="8.5"
                  fontFamily="monospace"
                  letterSpacing="0.14em"
                  style={{
                    animation: 'demahop-fade-in 0.3s ease-out 1.02s both',
                  }}
                >
                  EL.+14M
                </text>
              </svg>
            </div>

            {/* Revealed Brand Wordmark Underneath Completed Building */}
            <div className="mt-6 text-center overflow-hidden">
              <div
                style={{
                  animation:
                    'demahop-fade-rise 0.48s cubic-bezier(0.16, 1, 0.3, 1) 1.06s both',
                }}
                className="font-display text-4xl sm:text-6xl md:text-7xl tracking-[0.2em] font-extrabold text-white pl-[0.2em]"
              >
                DEMAHOP
              </div>
              <div
                style={{
                  animation:
                    'demahop-scale-x 0.42s cubic-bezier(0.16, 1, 0.3, 1) 1.18s both',
                }}
                className="mx-auto mt-4 h-px w-48 sm:w-64 origin-center bg-gradient-to-r from-transparent via-[#D97A54] to-transparent"
              />
              <p
                style={{
                  animation:
                    'demahop-fade-rise 0.38s cubic-bezier(0.16, 1, 0.3, 1) 1.28s both',
                }}
                className="mt-3 text-[11px] uppercase tracking-[0.28em] text-[#B4B6BA]"
              >
                Architectural Real Estate
              </p>
            </div>
          </div>

          {/* Bottom Bar + Optional Instant Skip */}
          <div className="relative z-10 flex items-center justify-between text-xs text-[#7D8085]">
            <span>Private Residences &amp; Developments</span>
            <button
              type="button"
              onClick={() => setVisible(false)}
              className="px-4 py-1.5 rounded-[50px] border border-white/15 text-[11px] uppercase tracking-[0.14em] text-[#B4B6BA] hover:text-white hover:border-white/35 transition-colors"
            >
              Enter Site
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function BrandLoader() {
  return (
    <Suspense fallback={null}>
      <BrandLoaderContent />
    </Suspense>
  );
}
