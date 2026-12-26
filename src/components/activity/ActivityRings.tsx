'use client';

interface ActivityRingsProps {
  minutes: number;
  minutesGoal: number;
  calories: number;
  caloriesGoal?: number;
  activeDays: number;
  daysGoal?: number;
}

/**
 * Three concentric Apple-inspired fitness rings:
 * - Outer: Training Minutes (#356BF0 -> #7AA2FF)
 * - Middle: Calories Burned (#E6197F -> #D3A6F7)
 * - Inner: Active Days / Consistency (#22D3EE -> #30D158)
 */
export function ActivityRings({
  minutes,
  minutesGoal,
  calories,
  caloriesGoal = 2500,
  activeDays,
  daysGoal = 5,
}: ActivityRingsProps) {
  const rings = [
    {
      label: 'Move',
      valueText: `${minutes}/${minutesGoal} min`,
      pct: Math.min(100, Math.round((minutes / Math.max(1, minutesGoal)) * 100)),
      r: 56,
      strokeStart: '#356BF0',
      strokeEnd: '#7AA2FF',
      gradId: 'flexRingMove',
      dotColor: '#7AA2FF',
    },
    {
      label: 'Burn',
      valueText: `${calories.toLocaleString()}/${caloriesGoal.toLocaleString()} Kcal`,
      pct: Math.min(100, Math.round((calories / Math.max(1, caloriesGoal)) * 100)),
      r: 42,
      strokeStart: '#E6197F',
      strokeEnd: '#D3A6F7',
      gradId: 'flexRingBurn',
      dotColor: '#D3A6F7',
    },
    {
      label: 'Consistency',
      valueText: `${activeDays}/${daysGoal} days`,
      pct: Math.min(100, Math.round((activeDays / Math.max(1, daysGoal)) * 100)),
      r: 28,
      strokeStart: '#22D3EE',
      strokeEnd: '#30D158',
      gradId: 'flexRingDays',
      dotColor: '#22D3EE',
    },
  ] as const;

  return (
    <div className="flex items-center gap-5">
      <svg
        role="img"
        aria-label={`Weekly activity rings: ${minutes} of ${minutesGoal} minutes, ${calories} of ${caloriesGoal} kilocalories, ${activeDays} of ${daysGoal} active days`}
        viewBox="0 0 136 136"
        className="h-32 w-32 shrink-0 -rotate-90"
      >
        <defs>
          {rings.map((ring) => (
            <linearGradient
              key={ring.gradId}
              id={ring.gradId}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor={ring.strokeStart} />
              <stop offset="100%" stopColor={ring.strokeEnd} />
            </linearGradient>
          ))}
        </defs>

        {rings.map((ring) => {
          const circumference = 2 * Math.PI * ring.r;
          const offset = circumference * (1 - ring.pct / 100);
          return (
            <g key={ring.label}>
              <circle
                cx="68"
                cy="68"
                r={ring.r}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="10"
              />
              <circle
                cx="68"
                cy="68"
                r={ring.r}
                fill="none"
                stroke={`url(#${ring.gradId})`}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                style={{
                  transition: 'stroke-dashoffset 600ms cubic-bezier(0.32, 0.72, 0, 1)',
                }}
              />
            </g>
          );
        })}
      </svg>

      <div className="min-w-0 flex-1 space-y-2.5">
        {rings.map((ring) => (
          <div key={ring.label} className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: ring.dotColor }}
              />
              <span className="text-xs font-semibold text-[#A9A8B0]">
                {ring.label}
              </span>
            </div>
            <span className="font-heading text-xs font-bold text-white tabular-nums">
              {ring.valueText}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
