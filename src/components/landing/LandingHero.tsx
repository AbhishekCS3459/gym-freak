'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';

interface LandingHeroProps {
  onJoinGym: () => void;
  onExploreGym: () => void;
}

export function LandingHero({ onJoinGym, onExploreGym }: LandingHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.12]);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative flex min-h-[100svh] items-end overflow-hidden bg-[#0e131a] pt-24 pb-14 sm:items-center sm:pb-16"
    >
      {/* Background Photography with Subtle Parallax */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: bgY, scale: bgScale }}
        className="pointer-events-none absolute inset-0 z-0"
      >
        <motion.img
          src="/images/hero-gomia.jpg"
          alt="National Gym Gomia athlete lifting barbell on the main floor"
          fetchPriority="high"
          initial={shouldReduceMotion ? undefined : { opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full object-cover object-[75%_18%] brightness-[1.06] contrast-[1.05] sm:object-center"
        />
        {/* Vivid Midnight-Slate Editorial Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e131a] via-[#0e131a]/30 to-[#0e131a]/45" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0e131a]/94 via-[#0e131a]/55 to-transparent" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 75% 30%, rgba(214,255,39,0.20), transparent 46%), radial-gradient(circle at 20% 80%, rgba(0,229,163,0.14), transparent 50%)',
          }}
        />
      </motion.div>

      {/* Content Container */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <motion.p
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="inline-flex flex-wrap items-center gap-2 text-[10px] font-semibold tracking-[0.14em] text-[#D6FF27] uppercase sm:text-xs sm:tracking-[0.22em]"
          >
            <span className="h-[1px] w-5 bg-[#D6FF27] sm:w-6" />
            <span>NATIONAL GYM GOMIA · BUILT FOR STRENGTH</span>
          </motion.p>

          <motion.h1
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="font-display mt-4 text-[30px] leading-[0.98] font-bold tracking-[-0.03em] text-[#F5F7F2] uppercase sm:mt-5 sm:text-6xl lg:text-[82px]"
          >
            YOUR <span className="text-[#D6FF27]">STRONGER</span>
            <br />
            SELF STARTS HERE.
          </motion.h1>

          <motion.p
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32 }}
            className="mt-5 max-w-xl text-sm leading-relaxed text-[#D0D8CE] sm:mt-6 sm:text-lg"
          >
            More than a gym. A place to build discipline, push limits, and become
            the strongest version of yourself.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.42 }}
            className="mt-7 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5"
          >
            <button
              type="button"
              onClick={onJoinGym}
              className="lime-glow group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#D6FF27] px-7 py-3.5 text-xs font-bold tracking-[0.09em] text-[#080A0A] uppercase transition hover:bg-[#B9E91B] active:scale-[0.98] sm:w-auto"
            >
              <span>JOIN THE GYM</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={onExploreGym}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-[#080A0A]/45 px-7 py-3.5 text-xs font-bold tracking-[0.09em] text-[#F5F7F2] uppercase backdrop-blur-sm transition hover:border-[#D6FF27]/60 hover:bg-white/[0.06] sm:w-auto"
            >
              EXPLORE THE GYM
            </button>
          </motion.div>

          {/* Sub-pillars */}
          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.56 }}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.12] pt-5 text-xs font-medium text-[#A1A99F]"
          >
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D6FF27]" />
              Strength Training
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D6FF27]" />
              Personal Fitness
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D6FF27]" />
              A Community That Pushes You Forward
            </span>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <button
        type="button"
        onClick={onExploreGym}
        aria-label="Scroll to About section"
        className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-1 text-[10px] font-semibold tracking-[0.2em] text-[#747D73] uppercase transition hover:text-[#D6FF27] sm:flex"
      >
        <span>Scroll</span>
        <motion.span
          animate={shouldReduceMotion ? undefined : { y: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
        >
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </button>
    </section>
  );
}
