'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

interface LandingFacilitiesProps {
  onEnquireFacility: (facilityName: string) => void;
}

const FACILITY_ZONES = [
  {
    name: 'Strength Training',
    description:
      'Dedicated floor space structured for compound lifts, progressive overload, and daily strength work.',
    image: '/images/hero-gomia.jpg',
    positionClass: 'object-top',
    spanClass: 'lg:col-span-7',
  },
  {
    name: 'Free Weights',
    description:
      'Dumbbell racks, benches, and plate-loaded stations arranged for focused hypertrophy sessions.',
    image: '/images/athlete-barbell-yellow.jpg',
    positionClass: 'object-top',
    spanClass: 'lg:col-span-5',
  },
  {
    name: 'Back & Machine Zone',
    description:
      'Plate-loaded and cable pull stations engineered for progressive upper-body strength and control.',
    image: '/images/athlete-latpulldown.jpg',
    positionClass: 'object-top',
    spanClass: 'lg:col-span-5',
  },
  {
    name: 'Full Floor Montage',
    description:
      'Barbells, cables, machines, and focused training zones built for daily consistency and results.',
    image: '/images/gomia-montage.jpg',
    positionClass: 'object-center',
    spanClass: 'lg:col-span-7',
  },
] as const;

export function LandingFacilities({ onEnquireFacility }: LandingFacilitiesProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="facilities"
      className="border-t border-slate-400/15 bg-[#141c26] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#D6FF27] uppercase">
              BUILT FOR YOUR NEXT LEVEL
            </p>
            <h2 className="font-display mt-3 text-3xl leading-[1.02] font-bold tracking-tight text-[#F5F7F2] uppercase sm:text-5xl">
              EVERYTHING YOU NEED.
              <br />
              NOTHING TO HOLD YOU BACK.
            </h2>
          </div>

          <p className="max-w-xs text-xs leading-relaxed text-[#747D73]">
            Representative floor preview. Visit National Gym Gomia in person to
            walk through all active training stations.
          </p>
        </div>

        {/* Photographic Facility Grid */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
          {FACILITY_ZONES.map((zone, idx) => (
            <motion.button
              key={zone.name}
              type="button"
              onClick={() => onEnquireFacility(zone.name)}
              initial={shouldReduceMotion ? undefined : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.55, delay: idx * 0.08 }}
              className={`surface-card-interactive group relative h-72 overflow-hidden rounded-2xl text-left sm:h-88 lg:h-[420px] ${zone.spanClass}`}
            >
              <div className="h-full w-full overflow-hidden">
                <img
                  src={zone.image}
                  alt={zone.name}
                  loading="lazy"
                  className={`h-full w-full object-cover ${zone.positionClass} brightness-[1.12] contrast-[1.05] transition-transform duration-700 ease-out group-hover:scale-105`}
                />
              </div>

              <div className="absolute inset-0 bg-gradient-to-t from-[#0e131a]/95 via-[#0e131a]/30 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#F5F7F2] sm:text-2xl">
                    {zone.name}
                  </h3>
                  <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#A1A99F] sm:text-sm">
                    {zone.description}
                  </p>
                </div>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#080A0A]/60 text-[#F5F7F2] transition group-hover:border-[#D6FF27] group-hover:bg-[#D6FF27] group-hover:text-[#080A0A]">
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
