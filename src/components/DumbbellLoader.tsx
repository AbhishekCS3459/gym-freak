'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { GYM_CONFIG } from '../config/gymConfig';

export interface DumbbellLoaderProps {
  /** Loading progress from 0 to 100. Omit for smooth indeterminate animation. */
  progress?: number;
  /** Gym display name shown below the emblem. */
  gymName?: string;
  /** Short badge mark shown beside the gym name. */
  badgeText?: string;
  /** Optional custom status label override (otherwise derived from stage). */
  statusLabel?: string;
  /** Fullscreen blurred glass overlay or inline centered block. */
  variant?: 'fullscreen' | 'inline';
  /** Called once after 100% completion animation and fade-out finish. */
  onComplete?: () => void;
}

const RING_RADIUS = 100;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

// Deterministic particle positions so SSR and client hydration always match.
const PARTICLES = [
  { left: '16%', delay: '0s', duration: '4.6s', size: 2.5 },
  { left: '26%', delay: '1.1s', duration: '5.2s', size: 2 },
  { left: '37%', delay: '0.5s', duration: '4.4s', size: 3 },
  { left: '48%', delay: '1.8s', duration: '5.6s', size: 2 },
  { left: '59%', delay: '0.9s', duration: '4.8s', size: 2.5 },
  { left: '68%', delay: '2.2s', duration: '5.0s', size: 2 },
  { left: '77%', delay: '0.3s', duration: '4.5s', size: 3 },
  { left: '85%', delay: '1.5s', duration: '5.4s', size: 2 },
] as const;

// Precompute 60 radial gauge tick lines around (120, 120).
const GAUGE_TICKS = Array.from({ length: 60 }, (_, index) => {
  const angle = (index * 6 * Math.PI) / 180;
  const isMajor = index % 5 === 0;
  const rInner = isMajor ? 109 : 111.5;
  const rOuter = 115;

  return {
    key: index,
    x1: Number((120 + rInner * Math.sin(angle)).toFixed(2)),
    y1: Number((120 - rInner * Math.cos(angle)).toFixed(2)),
    x2: Number((120 + rOuter * Math.sin(angle)).toFixed(2)),
    y2: Number((120 - rOuter * Math.cos(angle)).toFixed(2)),
    isMajor,
  };
});

function getStageLabel(value: number): string {
  if (value >= 100) return 'READY TO LIFT';
  if (value >= 72) return 'ALMOST READY';
  if (value >= 34) return 'LOADING PLATES';
  return 'WARMING UP';
}

export function DumbbellLoader({
  progress,
  gymName = GYM_CONFIG.brandName,
  badgeText = GYM_CONFIG.shortMark,
  statusLabel,
  variant = 'fullscreen',
  onComplete,
}: DumbbellLoaderProps) {
  const isIndeterminate = typeof progress !== 'number';
  const [autoProgress, setAutoProgress] = useState(0);
  const target = Math.max(0, Math.min(100, isIndeterminate ? autoProgress : progress));
  const [displayProgress, setDisplayProgress] = useState(target);
  const [phase, setPhase] = useState<'loading' | 'success' | 'exiting'>('loading');

  const displayRef = useRef(target);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Smoothly ramp indeterminate progress up to 88% when progress prop is omitted.
  useEffect(() => {
    if (!isIndeterminate) return;
    let rafId = 0;
    const start = performance.now();

    const ramp = (now: number) => {
      const ratio = Math.min(1, (now - start) / 1800);
      const eased = 1 - Math.pow(1 - ratio, 3);
      setAutoProgress(eased * 88);
      if (ratio < 1) {
        rafId = window.requestAnimationFrame(ramp);
      }
    };

    rafId = window.requestAnimationFrame(ramp);
    return () => window.cancelAnimationFrame(rafId);
  }, [isIndeterminate]);

  // Unique SVG gradient/clip IDs prevent collisions across multiple instances.
  const rawId = useId().replace(/:/g, '');
  const ids = useMemo(
    () => ({
      ringGrad: `ngRingGrad-${rawId}`,
      chrome: `ngChrome-${rawId}`,
      plateFace: `ngPlateFace-${rawId}`,
      plateBevel: `ngPlateBevel-${rawId}`,
      neon: `ngNeon-${rawId}`,
      knurl: `ngKnurl-${rawId}`,
      gripClip: `ngGripClip-${rawId}`,
      sideDef: `ngSide-${rawId}`,
    }),
    [rawId]
  );

  // Smoothly interpolate displayed percentage toward target progress at 60fps.
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      displayRef.current = target;
      setDisplayProgress(target);
      return;
    }

    let rafId = 0;

    const step = () => {
      const current = displayRef.current;
      const diff = target - current;

      if (Math.abs(diff) <= 0.25) {
        displayRef.current = target;
        setDisplayProgress(target);
        return;
      }

      const next = current + diff * 0.18;
      displayRef.current = next;
      setDisplayProgress(next);
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [target]);

  // Advance to 'success' once target reaches 100 and the displayed counter catches up.
  useEffect(() => {
    if (phase !== 'loading') return;
    if (target < 100 || displayProgress < 99.4) return;
    setPhase('success');
  }, [phase, target, displayProgress]);

  // Run the 'success' -> 'exiting' -> onComplete sequence cleanly across StrictMode.
  useEffect(() => {
    if (phase === 'loading') return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (phase === 'success') {
      const holdMs = prefersReducedMotion ? 100 : 320;
      const exitTimer = window.setTimeout(() => {
        setPhase('exiting');
      }, holdMs);
      return () => window.clearTimeout(exitTimer);
    }

    if (phase === 'exiting') {
      const fadeMs = prefersReducedMotion ? 160 : 400;
      const doneTimer = window.setTimeout(() => {
        onCompleteRef.current?.();
      }, fadeMs);
      return () => window.clearTimeout(doneTimer);
    }
  }, [phase]);

  const clamped = Math.max(0, Math.min(100, displayProgress));
  const roundedPct = Math.round(clamped);
  const strokeOffset = RING_CIRCUMFERENCE * (1 - clamped / 100);
  const dotAngle = (clamped / 100) * 2 * Math.PI;
  const dotX = Number((120 + RING_RADIUS * Math.sin(dotAngle)).toFixed(2));
  const dotY = Number((120 - RING_RADIUS * Math.cos(dotAngle)).toFixed(2));

  const stageLabel = statusLabel ?? getStageLabel(roundedPct);
  const isSuccess = phase === 'success' || phase === 'exiting';
  const isExiting = phase === 'exiting';
  const isFullscreen = variant === 'fullscreen';

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={roundedPct}
      aria-label={`Loading ${gymName}`}
      className={
        isFullscreen
          ? `fixed inset-0 z-[9999] flex touch-none select-none flex-col items-center justify-center overflow-hidden bg-[#090e14]/60 px-6 backdrop-blur-xl transition-[opacity,transform,backdrop-filter] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isExiting
                ? 'pointer-events-none scale-[1.02] opacity-0 backdrop-blur-none'
                : 'pointer-events-auto scale-100 opacity-100'
            }`
          : 'relative flex min-h-[55vh] w-full select-none flex-col items-center justify-center overflow-hidden px-6 py-12'
      }
      style={
        isFullscreen
          ? {
              backgroundImage:
                'radial-gradient(54% 46% at 50% 45%, rgba(9, 14, 20, 0.78) 0%, rgba(9, 14, 20, 0.35) 68%, rgba(9, 14, 20, 0.55) 100%)',
            }
          : undefined
      }
    >
      {/* Subtle center grid accent fading softly so blurred website stays visible */}
      {isFullscreen && (
        <div
          aria-hidden="true"
          className="ng-loader-grid pointer-events-none absolute inset-0 opacity-45"
        />
      )}

      {/* Minimal background particles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {PARTICLES.map((particle, idx) => (
          <span
            key={idx}
            className="ng-spark-drift absolute bottom-[22%] rounded-full bg-[#C6FF2E]/65"
            style={{
              left: particle.left,
              width: particle.size,
              height: particle.size,
              animationDelay: particle.delay,
              animationDuration: particle.duration,
              boxShadow: '0 0 6px rgba(198,255,46,0.45)',
            }}
          />
        ))}
      </div>

      {/* Centered Minimalistic Loader Stack */}
      <div className="relative z-10 flex w-[min(340px,88vw)] flex-col items-center">
        {/* Stage: Ambient Glow + High-Tech Gauge Ring + Pro Sculpted Dumbbell */}
        <div className="ng-enter-ring relative flex aspect-square w-[min(232px,62vw)] items-center justify-center">
          {/* Soft pulsing brand glow behind centerpiece */}
          <div
            aria-hidden="true"
            className="ng-glow-pulse pointer-events-none absolute -inset-[16%] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(198,255,46,0.18) 0%, rgba(25,230,140,0.08) 48%, transparent 70%)',
            }}
          />

          {/* 100% completion ring flash */}
          {isSuccess && (
            <div
              aria-hidden="true"
              className="ng-success-wave pointer-events-none absolute inset-[8%] rounded-full border border-[#C6FF2E]/85 shadow-[0_0_24px_rgba(198,255,46,0.5)]"
            />
          )}

          {/* Circular Progress & Outer Tick Gauge SVG */}
          <svg
            aria-hidden="true"
            viewBox="0 0 240 240"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id={ids.ringGrad} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#19E68C" />
                <stop offset="100%" stopColor="#C6FF2E" />
              </linearGradient>
            </defs>

            {/* Slowly rotating outer tick marks */}
            <g className="ng-ring-spin">
              {GAUGE_TICKS.map((tick) => (
                <line
                  key={tick.key}
                  x1={tick.x1}
                  y1={tick.y1}
                  x2={tick.x2}
                  y2={tick.y2}
                  stroke={
                    tick.isMajor
                      ? 'rgba(198, 255, 46, 0.44)'
                      : 'rgba(255, 255, 255, 0.14)'
                  }
                  strokeWidth={tick.isMajor ? 1.4 : 0.9}
                  strokeLinecap="round"
                />
              ))}
            </g>

            {/* Faint counter-rotating inner orbit */}
            <circle
              cx="120"
              cy="120"
              r="89"
              fill="none"
              stroke="rgba(198, 255, 46, 0.16)"
              strokeWidth="1"
              strokeDasharray="2 9"
              className="ng-ring-spin-rev"
            />

            {/* Subtle background track */}
            <circle
              cx="120"
              cy="120"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="2.5"
            />

            {/* Soft glowing halo underneath the active progress stroke */}
            <circle
              cx="120"
              cy="120"
              r={RING_RADIUS}
              fill="none"
              stroke={`url(#${ids.ringGrad})`}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={strokeOffset}
              transform="rotate(-90 120 120)"
              opacity="0.26"
              style={{ filter: 'blur(4px)' }}
            />

            {/* Crisp thin progress stroke */}
            <circle
              cx="120"
              cy="120"
              r={RING_RADIUS}
              fill="none"
              stroke={`url(#${ids.ringGrad})`}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={strokeOffset}
              transform="rotate(-90 120 120)"
            />

            {/* Glowing dot at the leading edge of the progress arc */}
            {clamped > 0 && (
              <circle
                cx={dotX}
                cy={dotY}
                r="3.8"
                fill="#FFFFFF"
                style={{
                  filter:
                    'drop-shadow(0 0 5px #C6FF2E) drop-shadow(0 0 11px #19E68C)',
                }}
              />
            )}
          </svg>

          {/* Sculpted Pro Hex/Beveled Dumbbell centered cleanly inside the ring */}
          <div className="ng-enter-dumbbell relative flex w-[74%] items-center justify-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 200 100"
              className={`w-full overflow-visible ${
                isSuccess ? 'ng-dumbbell-done' : 'ng-dumbbell-lift'
              }`}
              style={{
                filter:
                  'drop-shadow(0 10px 18px rgba(0, 0, 0, 0.72)) drop-shadow(0 0 16px rgba(25, 230, 140, 0.16))',
              }}
            >
              <defs>
                {/* Brushed chrome gradient for contoured handle & machined collars */}
                <linearGradient id={ids.chrome} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="22%" stopColor="#c2cfd6" />
                  <stop offset="48%" stopColor="#eef4f7" />
                  <stop offset="78%" stopColor="#5d6f78" />
                  <stop offset="100%" stopColor="#2a363d" />
                </linearGradient>

                {/* Matte urethane / forged iron plate face gradient */}
                <linearGradient id={ids.plateFace} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2b3f4a" />
                  <stop offset="45%" stopColor="#17232b" />
                  <stop offset="100%" stopColor="#0b1116" />
                </linearGradient>

                {/* Top specular & bottom shadow bevel for realistic thickness */}
                <linearGradient id={ids.plateBevel} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.26" />
                  <stop offset="24%" stopColor="#ffffff" stopOpacity="0.02" />
                  <stop offset="72%" stopColor="#000000" stopOpacity="0" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0.52" />
                </linearGradient>

                {/* Brand lime-to-emerald neon edge accent */}
                <linearGradient id={ids.neon} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C6FF2E" />
                  <stop offset="100%" stopColor="#19E68C" />
                </linearGradient>

                {/* Fine diamond knurling pattern on center grip */}
                <pattern
                  id={ids.knurl}
                  width="3.2"
                  height="3.2"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <path
                    d="M0 0H3.2M0 0V3.2"
                    stroke="#182228"
                    strokeWidth="0.7"
                    opacity="0.78"
                  />
                </pattern>

                <clipPath id={ids.gripClip}>
                  <path d="M62 43.5 Q100 41.5 138 43.5 L138 56.5 Q100 58.5 62 56.5 Z" />
                </clipPath>

                {/* Sculpted Left Weight Assembly (mirrored for Right) */}
                <g id={ids.sideDef}>
                  {/* Outer machined cap + chrome hex bolt */}
                  <path
                    d="M12 40 L18 37 L21 37 L21 63 L18 63 L12 60 Z"
                    fill={`url(#${ids.plateFace})`}
                    stroke="#49616e"
                    strokeWidth="0.85"
                    strokeLinejoin="round"
                  />
                  <circle cx="16.5" cy="50" r="2.6" fill={`url(#${ids.chrome})`} />

                  {/* Stepped outer chamfered bumper plate */}
                  <path
                    d="M21 28 L25 23 L33 23 L35 26 L35 74 L33 77 L25 77 L21 72 Z"
                    fill={`url(#${ids.plateFace})`}
                    stroke="#506b78"
                    strokeWidth="0.9"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M21 28 L25 23 L33 23 L35 26 L35 74 L33 77 L25 77 L21 72 Z"
                    fill={`url(#${ids.plateBevel})`}
                  />
                  {/* Subtle lime/green rim inlay */}
                  <rect
                    x="27.2"
                    y="29"
                    width="2.4"
                    height="42"
                    rx="1.2"
                    fill={`url(#${ids.neon})`}
                    opacity="0.88"
                  />

                  {/* Primary thick pro chamfered plate */}
                  <path
                    d="M36 16 L41 11 L52 11 L55 15 L55 85 L52 89 L41 89 L36 84 Z"
                    fill={`url(#${ids.plateFace})`}
                    stroke="#668696"
                    strokeWidth="1"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M36 16 L41 11 L52 11 L55 15 L55 85 L52 89 L41 89 L36 84 Z"
                    fill={`url(#${ids.plateBevel})`}
                  />
                  {/* Top chamfered rim catchlight */}
                  <path
                    d="M41.5 12.5 L51.5 12.5"
                    stroke="#ffffff"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    opacity="0.34"
                  />
                  {/* Recessed inner facet */}
                  <rect
                    x="40"
                    y="19"
                    width="11"
                    height="62"
                    rx="3"
                    fill="none"
                    stroke="rgba(0,0,0,0.45)"
                    strokeWidth="0.9"
                  />
                  {/* Crisp neon accent bar */}
                  <rect
                    x="44.2"
                    y="22"
                    width="3"
                    height="56"
                    rx="1.5"
                    fill={`url(#${ids.neon})`}
                  />

                  {/* Precision flanged chrome collar */}
                  <rect
                    x="55.5"
                    y="39"
                    width="7.5"
                    height="22"
                    rx="2"
                    fill={`url(#${ids.chrome})`}
                    stroke="#28353c"
                    strokeWidth="0.6"
                  />
                  <rect x="57.5" y="39" width="1.2" height="22" fill="#ffffff" opacity="0.58" />
                  <rect x="60.5" y="39" width="1" height="22" fill="#000000" opacity="0.25" />
                </g>
              </defs>

              {/* Left & right sculpted plate stacks */}
              <g className={isSuccess ? '' : 'ng-plates-shake'}>
                <use href={`#${ids.sideDef}`} />
                <use href={`#${ids.sideDef}`} transform="translate(200, 0) scale(-1, 1)" />
              </g>

              {/* Ergonomic contoured chrome handle with diamond knurling */}
              <path
                d="M63 44 Q100 41.8 137 44 L137 56 Q100 58.2 63 56 Z"
                fill={`url(#${ids.chrome})`}
              />
              <path
                d="M68 43.7 Q100 42.1 132 43.7 L132 56.3 Q100 57.9 68 56.3 Z"
                fill={`url(#${ids.knurl})`}
              />
              {/* Smooth center saddle */}
              <rect x="95" y="42.5" width="10" height="15" rx="1" fill="#182228" opacity="0.28" />
              {/* Top specular highlight & underside contour shadow */}
              <path
                d="M64 45.2 Q100 43.2 136 45.2"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.6"
                opacity="0.55"
              />
              <path
                d="M64 55 Q100 57 136 55"
                fill="none"
                stroke="#000000"
                strokeWidth="1.8"
                opacity="0.32"
              />

              {/* Moving metallic reflection sweep */}
              {!isSuccess && (
                <g clipPath={`url(#${ids.gripClip})`}>
                  <rect
                    x="70"
                    y="40"
                    width="14"
                    height="20"
                    fill="#ffffff"
                    className="ng-metal-reflect"
                  />
                </g>
              )}
            </svg>

            {/* Soft ground shadow anchored smoothly at bottom of ring stage */}
            <div
              aria-hidden="true"
              className="ng-floor-shadow pointer-events-none absolute -bottom-7 h-3 w-[82%] rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, rgba(25,230,140,0.12) 48%, transparent 72%)',
              }}
            />
          </div>
        </div>

        {/* Brand Emblem & Title */}
        <div className="ng-enter-name relative mt-6 flex items-center gap-3">
          {/* Soft pulsing aura behind logo badge */}
          <div
            aria-hidden="true"
            className="ng-glow-pulse pointer-events-none absolute -left-3 h-10 w-24 rounded-full blur-xl"
            style={{
              background:
                'radial-gradient(circle, rgba(198,255,46,0.28), transparent 70%)',
            }}
          />
          <span className="relative inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-gradient-to-br from-[#C6FF2E] to-[#19E68C] px-1.5 text-[10px] font-extrabold tracking-tight text-[#0a0f14] shadow-[0_0_16px_rgba(198,255,46,0.45)]">
            {badgeText}
          </span>
          <h1 className="font-display relative text-[13px] font-bold tracking-[0.24em] text-[#eef5f0] uppercase sm:text-[15px]">
            {gymName}
          </h1>
        </div>

        {/* Minimal Progress Bar + Stage Label + Animated Counter */}
        <div className="ng-enter-meter mt-5 w-full">
          <div className="flex items-center gap-2">
            <span className="h-4 w-1 rounded-full border border-white/15 bg-white/10" />

            <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.1] shadow-[inset_0_1px_2px_rgba(0,0,0,0.65)]">
              <div
                className="relative h-full rounded-full"
                style={{
                  width: `${clamped}%`,
                  background: 'linear-gradient(90deg, #19E68C 0%, #C6FF2E 100%)',
                  boxShadow: '0 0 12px rgba(25, 230, 140, 0.55)',
                }}
              >
                <span className="ng-bar-shimmer absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent" />
                {clamped > 2 && (
                  <span className="absolute top-1/2 right-0 h-2.5 w-2.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90 blur-[2px]" />
                )}
              </div>
            </div>

            <span className="h-4 w-1 rounded-full border border-white/15 bg-white/10" />
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] font-medium tracking-[0.2em] uppercase">
            <span className="text-[#8aa0a8] transition-opacity duration-200">
              {stageLabel}
            </span>
            <span className="font-display tabular-nums text-[#C6FF2E]">
              {roundedPct}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Global page-refresh preloader mounted in RootLayout.
 * Shows the blurred website behind a frosted-glass overlay while animating 0% -> 100%,
 * then reliably unmounts once complete.
 */
export function PageRefreshLoader() {
  const [progress, setProgress] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const minDurationMs = prefersReducedMotion ? 220 : 1200;
    const maxCapMs = 2400;

    let rafId = 0;
    let pageReady = document.readyState === 'complete';
    let completed = false;
    const startTime = performance.now();

    const onLoad = () => {
      pageReady = true;
    };

    if (!pageReady) {
      window.addEventListener('load', onLoad, { once: true });
    }

    const tick = (now: number) => {
      if (completed) return;

      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / minDurationMs);
      const eased = 1 - Math.pow(1 - ratio, 3);

      if ((pageReady && elapsed >= minDurationMs) || elapsed >= maxCapMs) {
        completed = true;
        setProgress(100);
        return;
      }

      setProgress(pageReady ? eased * 97 : Math.min(90, eased * 90));
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    // Failsafe guarantee so throttled/backgrounded tabs never stay blocked.
    const safetyFinishTimer = window.setTimeout(() => {
      completed = true;
      setProgress(100);
    }, maxCapMs + 100);

    const hardUnmountTimer = window.setTimeout(() => {
      setDismissed(true);
    }, maxCapMs + 1100);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('load', onLoad);
      window.clearTimeout(safetyFinishTimer);
      window.clearTimeout(hardUnmountTimer);
    };
  }, []);

  if (dismissed) return null;

  return (
    <DumbbellLoader
      progress={progress}
      gymName={GYM_CONFIG.brandName}
      onComplete={() => setDismissed(true)}
    />
  );
}
