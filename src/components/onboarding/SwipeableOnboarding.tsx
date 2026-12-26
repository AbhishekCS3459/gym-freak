'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { ONBOARDING_SLIDES } from '@/config/flexConfig';
import { FlexLogo } from '@/components/ui/FlexLogo';
import { GetStartedButton } from '@/components/ui/PillButton';

export function SwipeableOnboarding() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const slide = ONBOARDING_SLIDES[index];
  const isLast = index === ONBOARDING_SLIDES.length - 1;

  const goNext = () => {
    if (isLast) {
      router.push('/signup');
      return;
    }
    setIndex((prev) => Math.min(ONBOARDING_SLIDES.length - 1, prev + 1));
  };

  const goPrev = () => {
    setIndex((prev) => Math.max(0, prev - 1));
  };

  const handleGetStarted = () => {
    router.push('/signup');
  };

  return (
    <div
      className="relative min-h-screen overflow-hidden bg-[#1C1B1D] text-white"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') goNext();
        if (e.key === 'ArrowLeft') goPrev();
      }}
      tabIndex={0}
      aria-label="Flex onboarding showcase"
    >
      {/* Responsive split on md+, vertical studio hero + rounded sheet on mobile */}
      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 md:grid-cols-12 md:items-center md:gap-8 md:px-8 md:py-10">
        {/* Studio Fitness Visual Panel */}
        <div
          className="relative h-[56vh] min-h-[380px] w-full overflow-hidden md:col-span-6 md:h-[640px] md:rounded-[32px] md:border md:border-white/10"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const delta = endX - touchStartX.current;
            if (delta < -40) goNext();
            if (delta > 40) goPrev();
            touchStartX.current = null;
          }}
        >
          <div
            className={`absolute inset-0 bg-gradient-to-br ${slide.accent} transition-all duration-500`}
          />
          <img
            src={slide.image}
            alt={slide.title}
            className="h-full w-full object-cover object-top transition-opacity duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1B1D] via-transparent to-black/25 md:via-transparent md:to-transparent" />

          {/* Top-left Flex>> mark */}
          <div className="absolute top-6 right-6 left-6 z-10 flex items-center justify-between">
            <FlexLogo size="md" />
            <Link
              href="/login"
              className="flex-liquid-glass-clear inline-flex min-h-[44px] items-center rounded-full px-5 text-xs font-semibold text-white transition hover:bg-black/60 active:scale-[0.97]"
            >
              Sign In
            </Link>
          </div>

          {/* Desktop slide prev/next helpers */}
          <div className="absolute right-5 bottom-5 hidden items-center gap-2 md:flex">
            <button
              type="button"
              onClick={goPrev}
              disabled={index === 0}
              aria-label="Previous slide"
              className="flex-liquid-glass-clear flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-[#356BF0] disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() =>
                setIndex((prev) => (prev + 1) % ONBOARDING_SLIDES.length)
              }
              aria-label="Next slide"
              className="flex-liquid-glass-clear flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-[#356BF0]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Bottom Curved Content Sheet (Mobile) / Right Card (Desktop) */}
        <div className="relative z-10 -mt-10 flex flex-1 flex-col items-center justify-between rounded-t-[36px] bg-[#1C1B1D] px-7 pt-7 pb-10 text-center md:col-span-6 md:mt-0 md:items-start md:rounded-[32px] md:border md:border-white/[0.08] md:bg-[#2C2B2F]/85 md:p-12 md:text-left">
          {/* 4 Slide Indicator Dots with 44px hit targets */}
          <div
            role="tablist"
            aria-label="Onboarding slides"
            className="flex items-center justify-center gap-1 md:justify-start"
          >
            {ONBOARDING_SLIDES.map((s, idx) => {
              const active = idx === index;
              return (
                <button
                  key={s.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-label={`Slide ${idx + 1}: ${s.title}`}
                  onClick={() => setIndex(idx)}
                  className="flex min-h-[44px] min-w-[28px] items-center justify-center px-1"
                >
                  <span
                    className={`h-2 rounded-full transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                      active ? 'w-7 bg-[#356BF0]' : 'w-2 bg-white/30 hover:bg-white/50'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-6 max-w-md space-y-3">
            <h1 className="font-heading text-2xl leading-tight font-extrabold tracking-tight text-white sm:text-3xl md:text-4xl">
              {slide.title}
            </h1>
            <p className="text-sm leading-relaxed text-[#A9A8B0] sm:text-base">
              {slide.description}
            </p>
          </div>

          <div className="mt-8 flex w-full flex-col items-center gap-4 md:items-start">
            <GetStartedButton
              label={isLast ? 'Get Started' : 'Get Started'}
              onClick={handleGetStarted}
              className="w-full max-w-xs md:w-auto"
            />
            <div className="flex items-center gap-4 text-xs text-[#A9A8B0]">
              <span>Already a member?</span>
              <Link
                href="/login"
                className="font-bold text-white underline decoration-[#356BF0] underline-offset-4 hover:text-[#D3A6F7]"
              >
                Log in
              </Link>
              {!isLast && (
                <>
                  <span aria-hidden="true">•</span>
                  <button
                    type="button"
                    onClick={goNext}
                    className="font-semibold text-[#D3A6F7] hover:text-white"
                  >
                    Next slide →
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
