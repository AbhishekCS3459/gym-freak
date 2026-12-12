'use client';

import { motion, useReducedMotion } from 'framer-motion';

const PRINCIPLES = [
  {
    num: '01',
    title: 'DISCIPLINE',
    copy: 'Show up. Put in the work. Stay consistent.',
  },
  {
    num: '02',
    title: 'STRENGTH',
    copy: 'Build physical and mental strength through training.',
  },
  {
    num: '03',
    title: 'COMMUNITY',
    copy: 'Train alongside people who motivate you to do better.',
  },
] as const;

export function LandingAbout() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="about"
      className="studio-canvas border-t border-white/[0.09] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Asymmetric Editorial Photography Pair */}
          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative lg:col-span-6"
          >
            <div className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101310]">
              <img
                src="/images/athlete-barbell-yellow.jpg"
                alt="National Gym Gomia athlete lifting yellow 15kg Challenge barbell plates"
                loading="lazy"
                className="aspect-[3/4] w-full object-cover object-top brightness-[1.06] contrast-[1.04] transition duration-700 hover:scale-[1.03]"
              />
            </div>

            {/* Supporting Detail Photograph */}
            <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#151A17] shadow-2xl sm:absolute sm:-right-6 sm:-bottom-8 sm:mt-0 sm:w-64">
              <img
                src="/images/athlete-latpulldown.jpg"
                alt="Wide-grip lat pulldown session at National Gym Gomia"
                loading="lazy"
                className="aspect-[4/3] w-full object-cover object-top"
              />
              <div className="border-t border-white/[0.08] bg-[#101310] px-4 py-2.5">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-[#D6FF27] uppercase">
                  Gomia, Jharkhand
                </p>
                <p className="mt-0.5 text-xs text-[#A1A99F]">
                  Focused training environment
                </p>
              </div>
            </div>
          </motion.div>

          {/* Copy + 3 Oversized Numerical Principles */}
          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 lg:pl-4"
          >
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#D6FF27] uppercase">
              MORE THAN JUST TRAINING
            </p>
            <h2 className="font-display mt-3 text-3xl leading-[1.02] font-bold tracking-tight text-[#F5F7F2] uppercase sm:text-5xl">
              BUILT ON DISCIPLINE.
              <br />
              DRIVEN BY RESULTS.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#C2CCC0]">
              At National Gym Gomia, fitness is more than lifting weights. It&apos;s
              about consistency, confidence, and becoming better every single day.
            </p>

            <div className="mt-10 divide-y divide-white/[0.09] border-y border-white/[0.09]">
              {PRINCIPLES.map((item) => (
                <div
                  key={item.num}
                  className="flex items-start gap-5 py-5 sm:items-center sm:gap-7"
                >
                  <span className="font-display tabular-nums text-3xl font-bold tracking-tight text-[#D6FF27] sm:text-4xl">
                    {item.num}
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-bold tracking-[0.12em] text-[#F5F7F2] uppercase sm:text-base">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#A1A99F]">{item.copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
