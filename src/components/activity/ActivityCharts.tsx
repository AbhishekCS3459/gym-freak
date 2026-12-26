'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { WorkoutLog } from '@/types/database';

interface ActivityChartsProps {
  logs: WorkoutLog[];
  days?: 7 | 14;
}

export function ActivityCharts({ logs, days = 7 }: ActivityChartsProps) {
  const buckets = Array.from({ length: days }, (_, idx) => {
    const d = new Date(Date.now() - (days - 1 - idx) * 86_400_000);
    const iso = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    const dayLogs = logs.filter(
      (l) => new Date(l.completed_at).toISOString().slice(0, 10) === iso
    );

    const minutes = Math.round(
      dayLogs.reduce((acc, item) => acc + item.duration_sec, 0) / 60
    );
    const calories = dayLogs.reduce(
      (acc, item) => acc + item.calories_burned,
      0
    );

    return { label, minutes, calories };
  });

  const totalMinutes = buckets.reduce((acc, b) => acc + b.minutes, 0);
  const peakMinutes = Math.max(0, ...buckets.map((b) => b.minutes));
  const totalCalories = buckets.reduce((acc, b) => acc + b.calories, 0);
  const avgCalories = Math.round(totalCalories / Math.max(1, days));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Minutes Bar Chart */}
      <div className="flex-card p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-white">
              Training Minutes
            </h2>
            <p className="text-xs text-[#A9A8B0]">
              {totalMinutes} min total • Peak {peakMinutes} min/day
            </p>
          </div>
          <span className="rounded-full bg-[#356BF0]/20 px-3 py-1 text-xs font-semibold text-[#7AA2FF]">
            {days}d
          </span>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={buckets}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="label"
                tick={{ fill: '#A9A8B0', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#A9A8B0', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={32}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1C1B1D',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '14px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="minutes" fill="#356BF0" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Calories Area Chart */}
      <div className="flex-card p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-white">
              Calories Burned
            </h2>
            <p className="text-xs text-[#A9A8B0]">
              {totalCalories.toLocaleString()} Kcal total • ~{avgCalories} Kcal/day
            </p>
          </div>
          <span className="rounded-full bg-[#E6197F]/20 px-3 py-1 text-xs font-semibold text-[#D3A6F7]">
            Kcal
          </span>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={buckets}>
              <defs>
                <linearGradient id="flexCalGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E6197F" stopOpacity={0.55} />
                  <stop offset="95%" stopColor="#356BF0" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="label"
                tick={{ fill: '#A9A8B0', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#A9A8B0', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={38}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1C1B1D',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '14px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="calories"
                stroke="#E6197F"
                strokeWidth={2.5}
                fill="url(#flexCalGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
