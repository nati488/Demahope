'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowUp, Building2, Compass } from 'lucide-react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
  direction?: 'up' | 'left' | 'right';
}

export function ScrollProgressBar() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left bg-gradient-to-r from-[#A84A24] via-[#D97A54] to-[#A84A24] z-50 pointer-events-none"
    />
  );
}

export function FloatingScrollTop() {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 520);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.85 }}
          whileHover={shouldReduceMotion ? undefined : { y: -3, scale: 1.06 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          className="fixed bottom-6 right-6 z-30 inline-flex items-center gap-2 bg-[#141516]/90 backdrop-blur-md text-white hover:bg-[#A84A24] border border-white/15 px-4 py-3 rounded-[50px] shadow-lg text-xs font-semibold uppercase tracking-[0.1em]"
        >
          <ArrowUp className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Top</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export function ArchitecturalMarquee({
  items,
  dark = false,
  className = '',
}: {
  items: string[];
  dark?: boolean;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div
      className={`relative overflow-hidden border-y ${
        dark
          ? 'bg-[#141516] border-white/10 text-[#ECEAE4]'
          : 'bg-[#ECEAE4]/70 border-black/10 text-[#141516]'
      } py-3.5 select-none ${className}`}
      aria-hidden="true"
    >
      {shouldReduceMotion ? (
        <div className="max-w-[1380px] mx-auto px-5 flex items-center justify-between gap-8 text-[11px] font-semibold uppercase tracking-[0.22em] overflow-hidden">
          {items.map((item) => (
            <span key={item} className="whitespace-nowrap">
              {item}
            </span>
          ))}
        </div>
      ) : (
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          className="flex items-center gap-10 w-max will-change-transform"
        >
          {repeated.map((item, idx) => (
            <div
              key={`${item}-${idx}`}
              className="flex items-center gap-10 whitespace-nowrap"
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em]">
                {item}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#A84A24]" />
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

export function ScrollTimelineRail({
  className = '',
}: {
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.8', 'end 0.3'],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
  });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`relative w-[2px] bg-black/10 overflow-hidden rounded-[50px] ${className}`}
    >
      <motion.div
        style={shouldReduceMotion ? { scaleY: 1 } : { scaleY }}
        className="w-full h-full origin-top bg-gradient-to-b from-[#A84A24] via-[#D97A54] to-[#141516]"
      />
    </div>
  );
}

export function FloatingOrbitalBadge({
  label,
  className = '',
}: {
  label: string;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.9 }}
      animate={shouldReduceMotion ? undefined : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.65, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
      className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-[50px] bg-black/55 backdrop-blur-md border border-white/20 text-white text-[11px] font-medium uppercase tracking-[0.16em] ${className}`}
    >
      <motion.span
        animate={shouldReduceMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
        className="inline-flex items-center justify-center"
      >
        <Compass className="w-3.5 h-3.5 text-[#E69D7E]" aria-hidden="true" />
      </motion.span>
      <span>{label}</span>
    </motion.div>
  );
}

export function MaskHeadline({
  children,
  className = '',
  delay = 0,
  immediate = false,
  direction = 'up',
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();
  const outerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(outerRef, { once: false, amount: 0.08 });

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const hiddenState =
    direction === 'left'
      ? { x: -28, y: 0, opacity: 0 }
      : direction === 'right'
        ? { x: 28, y: 0, opacity: 0 }
        : { x: 0, y: 26, opacity: 0 };

  if (immediate) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <motion.div
          initial={
            direction === 'left'
              ? { x: -16, y: 0, opacity: 0.15 }
              : direction === 'right'
                ? { x: 16, y: 0, opacity: 0.15 }
                : { x: 0, y: 14, opacity: 0.15 }
          }
          animate={{ x: 0, y: 0, opacity: 1 }}
          transition={{ duration: 0.28, delay, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.div>
      </div>
    );
  }

  return (
    <div ref={outerRef} className={`overflow-hidden ${className}`}>
      <motion.div
        initial={hiddenState}
        animate={isInView ? { x: 0, y: 0, opacity: 1 } : hiddenState}
        transition={{ duration: 0.56, delay: isInView ? delay : 0, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function StaggeredTextReveal({
  children,
  className = '',
  delay = 0,
  immediate = false,
  direction = 'up',
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();
  const outerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(outerRef, { once: false, amount: 0.08 });

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const hiddenState =
    direction === 'left'
      ? { opacity: 0, x: -26, y: 0 }
      : direction === 'right'
        ? { opacity: 0, x: 26, y: 0 }
        : { opacity: 0, x: 0, y: 22 };

  if (immediate) {
    return (
      <motion.div
        initial={hiddenState}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.46, delay, ease: [0.16, 1, 0.3, 1] }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div ref={outerRef} className={className}>
      <motion.div
        initial={hiddenState}
        animate={isInView ? { opacity: 1, x: 0, y: 0 } : hiddenState}
        transition={{ duration: 0.52, delay: isInView ? delay : 0, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function SideTextReveal({
  children,
  className = '',
  delay = 0,
  direction = 'left',
  immediate = false,
}: RevealProps & { direction?: 'left' | 'right' }) {
  const shouldReduceMotion = useReducedMotion();
  const outerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(outerRef, { once: false, amount: 0.08 });

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const offset = direction === 'left' ? -36 : 36;

  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, x: offset }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.56, delay, ease: [0.16, 1, 0.3, 1] }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div ref={outerRef} className={className}>
      <motion.div
        initial={{ opacity: 0, x: offset }}
        animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: offset }}
        transition={{ duration: 0.62, delay: isInView ? delay : 0, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function ScrollTextDrift({
  children,
  className = '',
  distance = 22,
}: {
  children: React.ReactNode;
  className?: string;
  distance?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
}

export function ScrollCardReveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();
  const outerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(outerRef, { once: false, amount: 0.06 });

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const hiddenState =
    direction === 'left'
      ? { opacity: 0, x: -34, y: 10, scale: 0.97 }
      : direction === 'right'
        ? { opacity: 0, x: 34, y: 10, scale: 0.97 }
        : { opacity: 0, x: 0, y: 32, scale: 0.97 };

  return (
    <div ref={outerRef} className={className}>
      <motion.div
        initial={hiddenState}
        animate={
          isInView
            ? { opacity: 1, x: 0, y: 0, scale: 1 }
            : hiddenState
        }
        whileHover={{ y: -6, transition: { type: 'spring', stiffness: 320, damping: 22 } }}
        transition={{
          duration: 0.6,
          delay: isInView ? delay : 0,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="w-full h-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

export function MotionButtonGroup({
  children,
  className = '',
  delay = 0,
  immediate = false,
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();
  const outerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(outerRef, { once: false, amount: 0.08 });

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div ref={outerRef} className={className}>
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={
          isInView
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: 0, y: 18, scale: 0.96 }
        }
        transition={{ duration: 0.52, delay: isInView ? delay : 0, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function MotionActionLink({
  href,
  children,
  className = '',
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <Link href={href} prefetch={true} className={`rounded-[50px] ${className}`}>
        {children}
      </Link>
    );
  }

  return (
    <motion.div
      className="inline-flex"
      whileHover={{ y: -2, scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
    >
      <Link href={href} prefetch={true} className={`rounded-[50px] ${className}`}>
        {children}
      </Link>
    </motion.div>
  );
}

export function MotionActionButton({
  children,
  className = '',
  type = 'button',
  onClick,
  disabled,
  'aria-label': ariaLabel,
  'aria-expanded': ariaExpanded,
  'aria-pressed': ariaPressed,
}: {
  children: React.ReactNode;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  disabled?: boolean;
  'aria-label'?: string;
  'aria-expanded'?: boolean;
  'aria-pressed'?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-expanded={ariaExpanded}
      aria-pressed={ariaPressed}
      whileHover={shouldReduceMotion || disabled ? undefined : { y: -2, scale: 1.03 }}
      whileTap={shouldReduceMotion || disabled ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={`rounded-[50px] ${className}`}
    >
      {children}
    </motion.button>
  );
}

export function ClipImageFrame({
  children,
  className = '',
  delay = 0,
  direction = 'center',
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: 'left' | 'right' | 'center';
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const isInView = useInView(ref, { once: false, amount: 0.06 });

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const scrollScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1.01, 1.06]);
  const scrollY = useTransform(scrollYProgress, [0, 1], [-16, 16]);

  if (shouldReduceMotion) {
    return (
      <div className={`relative overflow-hidden rounded-[50px] ${className}`}>
        {children}
      </div>
    );
  }

  const hiddenClip =
    direction === 'left'
      ? {
          clipPath: 'inset(0% 100% 0% 0% round 50px)',
          opacity: 0.35,
          x: -24,
        }
      : direction === 'right'
        ? {
            clipPath: 'inset(0% 0% 0% 100% round 50px)',
            opacity: 0.35,
            x: 24,
          }
        : {
            clipPath: 'inset(8% 0% 8% 0% round 50px)',
            opacity: 0.4,
            x: 0,
          };

  return (
    <div ref={ref} className={`relative overflow-hidden rounded-[50px] ${className}`}>
      <motion.div
        initial={hiddenClip}
        animate={
          isInView
            ? {
                clipPath: 'inset(0% 0% 0% 0% round 50px)',
                opacity: 1,
                x: 0,
              }
            : hiddenClip
        }
        whileHover={{ scale: 1.015 }}
        transition={{ duration: 0.82, delay: isInView ? delay : 0, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full h-full overflow-hidden rounded-[50px]"
      >
        <motion.div
          style={{ scale: scrollScale, y: scrollY }}
          className="relative w-full h-full"
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

export function ScrollZoomImageFrame({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const isInView = useInView(ref, { once: false, amount: 0.06 });

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const scale = useTransform(scrollYProgress, [0, 0.55, 1], [1.08, 1.01, 1.06]);
  const y = useTransform(scrollYProgress, [0, 1], [-12, 12]);

  if (shouldReduceMotion) {
    return (
      <div className={`relative overflow-hidden rounded-[50px] ${className}`}>
        {children}
      </div>
    );
  }

  const hiddenState =
    direction === 'left'
      ? { opacity: 0.25, x: -28, y: 0, scale: 0.97 }
      : direction === 'right'
        ? { opacity: 0.25, x: 28, y: 0, scale: 0.97 }
        : { opacity: 0.25, x: 0, y: 22, scale: 0.97 };

  return (
    <div ref={ref} className={`relative overflow-hidden rounded-[50px] ${className}`}>
      <motion.div
        initial={hiddenState}
        animate={isInView ? { opacity: 1, x: 0, y: 0, scale: 1 } : hiddenState}
        transition={{ duration: 0.65, delay: isInView ? delay : 0, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full h-full overflow-hidden rounded-[50px]"
      >
        <motion.div style={{ scale, y }} className="relative w-full h-full">
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

export function ParallaxArchitecturalPlate({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1.02, 1.06]);

  return (
    <div ref={ref} className={`relative overflow-hidden rounded-[50px] ${className}`}>
      {shouldReduceMotion ? (
        <div className="relative w-full h-full rounded-[50px] overflow-hidden">
          {children}
        </div>
      ) : (
        <motion.div
          style={{ y, scale }}
          className="relative w-full h-[116%] -mt-[8%] rounded-[50px]"
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}

export function ArchitecturalRule({ className = '' }: { className?: string }) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: false, amount: 0.1 });

  if (shouldReduceMotion) {
    return <div className={`h-px w-full bg-black/10 ${className}`} />;
  }

  return (
    <div ref={ref} className={`w-full ${className}`}>
      <motion.div
        initial={{ scaleX: 0 }}
        animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
        className="h-px w-full origin-left bg-black/10"
      />
    </div>
  );
}

interface ArchitecturalImageProps {
  src: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  priority?: boolean;
  sizes?: string;
  className?: string;
  sharp?: boolean;
}

export function ArchitecturalImage({
  src,
  alt,
  fill = true,
  width,
  height,
  priority = false,
  sizes = '(max-width: 768px) 100vw, 50vw',
  className = 'object-cover',
  sharp = false,
}: ArchitecturalImageProps) {
  const [failed, setFailed] = useState(false);
  const radiusClass = sharp ? 'hero-sharp-img rounded-none' : 'rounded-[50px]';

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full h-full ${radiusClass} flex flex-col items-center justify-center bg-gradient-to-br from-[#ECEAE4] to-[#DCD8CE] text-[#585A5E] p-6 text-center`}
      >
        <Building2 className="w-7 h-7 mb-2 opacity-60" aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide max-w-[22ch]">{alt}</span>
      </div>
    );
  }

  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${radiusClass} ${className}`}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width || 1200}
      height={height || 900}
      priority={priority}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${radiusClass} ${className}`}
    />
  );
}

const RAIN_STREAKS = [
  { left: '6%', height: 68, delay: '0s', duration: '7.8s', opacity: 0.18 },
  { left: '14%', height: 92, delay: '2.1s', duration: '9.4s', opacity: 0.14 },
  { left: '23%', height: 58, delay: '4.3s', duration: '7.1s', opacity: 0.2 },
  { left: '34%', height: 84, delay: '1.2s', duration: '8.9s', opacity: 0.13 },
  { left: '46%', height: 64, delay: '3.4s', duration: '7.6s', opacity: 0.17 },
  { left: '57%', height: 96, delay: '0.7s', duration: '9.8s', opacity: 0.14 },
  { left: '68%', height: 62, delay: '2.8s', duration: '8.2s', opacity: 0.19 },
  { left: '79%', height: 88, delay: '4.9s', duration: '9.1s', opacity: 0.15 },
  { left: '89%', height: 70, delay: '1.6s', duration: '7.9s', opacity: 0.17 },
  { left: '95%', height: 54, delay: '3.9s', duration: '8.6s', opacity: 0.14 },
];

export function SubtleRainAtmosphere({
  tone = 'warm',
  className = '',
}: {
  tone?: 'warm' | 'light' | 'bronze';
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  if (shouldReduceMotion) return null;

  const streakGradient =
    tone === 'light'
      ? 'linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.45) 55%, transparent 100%)'
      : tone === 'bronze'
        ? 'linear-gradient(180deg, transparent 0%, rgba(168,74,36,0.34) 55%, transparent 100%)'
        : 'linear-gradient(180deg, transparent 0%, rgba(20,21,22,0.22) 55%, transparent 100%)';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {RAIN_STREAKS.map((streak, i) => (
        <span
          key={i}
          style={{
            left: streak.left,
            height: `${streak.height}px`,
            opacity: streak.opacity,
            background: streakGradient,
            animation: `demahop-rain-fall ${streak.duration} linear ${streak.delay} infinite`,
          }}
          className="absolute -top-24 w-px will-change-transform"
        />
      ))}
    </div>
  );
}

export function AmbientArchitecturalOrbs({
  variant = 'warm',
  className = '',
}: {
  variant?: 'warm' | 'stone' | 'champagne';
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const yOne = useTransform(scrollYProgress, [0, 1], [-28, 34]);
  const yTwo = useTransform(scrollYProgress, [0, 1], [32, -28]);
  const scaleOne = useTransform(scrollYProgress, [0, 0.5, 1], [0.92, 1.08, 0.96]);

  const primaryColor =
    variant === 'champagne'
      ? 'bg-[#D97A54]/14'
      : variant === 'stone'
        ? 'bg-[#A84A24]/10'
        : 'bg-[#E69D7E]/20';

  const secondaryColor =
    variant === 'champagne'
      ? 'bg-[#141516]/[0.045]'
      : variant === 'stone'
        ? 'bg-[#C9C2B4]/28'
        : 'bg-[#DCD5C7]/35';

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <motion.div
        style={shouldReduceMotion ? undefined : { y: yOne, scale: scaleOne }}
        className={`absolute -top-24 -right-20 w-[340px] sm:w-[480px] h-[340px] sm:h-[480px] rounded-full ${primaryColor} blur-[95px]`}
      />
      <motion.div
        style={shouldReduceMotion ? undefined : { y: yTwo }}
        className={`absolute -bottom-28 -left-24 w-[300px] sm:w-[440px] h-[300px] sm:h-[440px] rounded-full ${secondaryColor} blur-[105px]`}
      />
    </div>
  );
}

export function ArchitecturalPatternLayer({
  variant = 'grid',
  className = '',
}: {
  variant?: 'grid' | 'dots' | 'elevation';
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-14, 14]);

  const patternStyle =
    variant === 'dots'
      ? {
          backgroundImage:
            'radial-gradient(rgba(20, 21, 22, 0.24) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }
      : variant === 'elevation'
        ? {
            backgroundImage:
              'repeating-linear-gradient(125deg, rgba(20, 21, 22, 0.7) 0px, rgba(20, 21, 22, 0.7) 1px, transparent 1px, transparent 56px)',
          }
        : {
            backgroundImage:
              'linear-gradient(to right, rgba(20, 21, 22, 0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(20, 21, 22, 0.55) 1px, transparent 1px)',
            backgroundSize: '76px 76px',
          };

  const defaultOpacity =
    variant === 'dots' ? 'opacity-[0.22]' : 'opacity-[0.045]';

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${defaultOpacity} ${className}`}
    >
      <motion.div
        style={shouldReduceMotion ? patternStyle : { ...patternStyle, y }}
        className="absolute -inset-6"
      />
    </div>
  );
}

export function FloatingArchitecturalAccent({
  className = '',
}: {
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  if (shouldReduceMotion) return null;

  return (
    <div
      aria-hidden="true"
      style={{ animation: 'demahop-float-orbit 26s ease-in-out infinite' }}
      className={`pointer-events-none absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full border border-[#A84A24]/15 flex items-center justify-center ${className}`}
    >
      <div className="w-[72%] h-[72%] rounded-full border border-black/[0.06]" />
    </div>
  );
}

export function BlurFocusReveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: false, amount: 0.08 });

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const hiddenState =
    direction === 'left'
      ? { opacity: 0, x: -24, y: 0, filter: 'blur(6px)' }
      : direction === 'right'
        ? { opacity: 0, x: 24, y: 0, filter: 'blur(6px)' }
        : { opacity: 0, x: 0, y: 20, filter: 'blur(6px)' };

  return (
    <div ref={ref} className={className}>
      <motion.div
        initial={hiddenState}
        animate={
          isInView
            ? { opacity: 1, x: 0, y: 0, filter: 'blur(0px)' }
            : hiddenState
        }
        transition={{
          duration: 0.58,
          delay: isInView ? delay : 0,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
