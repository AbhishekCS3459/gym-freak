'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';

const GALLERY_ITEMS = [
  {
    src: '/images/gomia-montage.jpg',
    alt: 'National Gym Gomia training montage across strength and cable stations',
    label: 'Gomia Training Montage',
    aspect: 'aspect-[16/10] md:col-span-2',
    pos: 'object-center',
  },
  {
    src: '/images/athlete-barbell-yellow.jpg',
    alt: 'National Gym Gomia athlete lifting yellow 15kg Challenge barbell plates',
    label: 'Barbell & Machines',
    aspect: 'aspect-[3/4]',
    pos: 'object-top',
  },
  {
    src: '/images/athlete-latpulldown.jpg',
    alt: 'Wide-grip lat pulldown workout at National Gym Gomia',
    label: 'Back & Pulldown Bay',
    aspect: 'aspect-[3/4]',
    pos: 'object-top',
  },
  {
    src: '/images/athlete-cables.jpg',
    alt: 'Cable crossover chest fly session at National Gym Gomia',
    label: 'Cable Crossover',
    aspect: 'aspect-[3/4]',
    pos: 'object-top',
  },
  {
    src: '/images/athlete-biceps.jpg',
    alt: 'National Gym Gomia athlete under hexagon ceiling lights',
    label: 'Gomia Floor',
    aspect: 'aspect-[3/4]',
    pos: 'object-top',
  },
  {
    src: '/images/hero-gomia.jpg',
    alt: 'National Gym Gomia athlete deadlifting a loaded barbell',
    label: 'Strength Floor • Deadlift',
    aspect: 'aspect-[16/10] md:col-span-2',
    pos: 'object-center',
  },
] as const;

export function LandingGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % GALLERY_ITEMS.length
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex]);

  return (
    <section className="studio-canvas border-t border-white/[0.09] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#D6FF27] uppercase">
              THE ATMOSPHERE
            </p>
            <h2 className="font-display mt-3 text-3xl leading-[1.02] font-bold tracking-tight text-[#F5F7F2] uppercase sm:text-5xl">
              BUILT TO FOCUS.
            </h2>
          </div>
          <p className="max-w-xs text-xs text-[#94A3B8]">
            Real training moments inside National Gym Gomia. Tap any frame to
            inspect full screen.
          </p>
        </div>

        {/* Asymmetric Editorial Gallery */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {GALLERY_ITEMS.map((item, idx) => (
            <motion.button
              key={item.label}
              type="button"
              onClick={() => setActiveIndex(idx)}
              initial={shouldReduceMotion ? undefined : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: idx * 0.05 }}
              className={`surface-card-interactive group relative overflow-hidden rounded-2xl text-left ${item.aspect}`}
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className={`h-full w-full object-cover ${item.pos} brightness-[1.08] contrast-[1.04] transition-transform duration-700 ease-out group-hover:scale-105`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e131a]/88 via-transparent to-transparent opacity-85 transition group-hover:opacity-100" />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4">
                <span className="font-display text-sm font-semibold text-[#F5F7F2]">
                  {item.label}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#0e131a]/75 text-[#F5F7F2] opacity-80 transition group-hover:border-[#D6FF27] group-hover:text-[#D6FF27] group-hover:opacity-100">
                  <Expand className="h-3.5 w-3.5" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
            onClick={() => setActiveIndex(null)}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close gallery lightbox"
              className="absolute top-4 right-4 z-10 rounded-full border border-white/15 bg-[#101310] p-2.5 text-[#F5F7F2] hover:border-[#D6FF27] hover:text-[#D6FF27]"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex(
                  (activeIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
                );
              }}
              aria-label="Previous image"
              className="absolute left-3 z-10 rounded-full border border-white/15 bg-[#101310]/85 p-2.5 text-[#F5F7F2] hover:border-[#D6FF27] hover:text-[#D6FF27] sm:left-6"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <motion.div
              key={activeIndex}
              initial={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-[#101310]"
            >
              <img
                src={GALLERY_ITEMS[activeIndex].src}
                alt={GALLERY_ITEMS[activeIndex].alt}
                className="max-h-[75vh] w-full object-contain bg-[#080A0A]"
              />
              <div className="flex items-center justify-between border-t border-white/[0.08] px-5 py-3 text-xs">
                <span className="font-display font-semibold text-[#F5F7F2]">
                  {GALLERY_ITEMS[activeIndex].label}
                </span>
                <span className="tabular-nums text-[#747D73]">
                  {activeIndex + 1} / {GALLERY_ITEMS.length}
                </span>
              </div>
            </motion.div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((activeIndex + 1) % GALLERY_ITEMS.length);
              }}
              aria-label="Next image"
              className="absolute right-3 z-10 rounded-full border border-white/15 bg-[#101310]/85 p-2.5 text-[#F5F7F2] hover:border-[#D6FF27] hover:text-[#D6FF27] sm:right-6"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
