'use client';

import { useEffect, useMemo } from 'react';
import { CheckCircle2, MapPin, ShieldCheck, X } from 'lucide-react';
import type { Member } from '../types/gym';
import { formatHumanDate, getInitials, getMemberStatus } from '../utils/memberUtils';

interface MemberQrPassModalProps {
  member: Member;
  todayIso: string;
  onClose: () => void;
}

function buildDeterministicMatrix(seedStr: string, size = 15): boolean[][] {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const drawFinder = (ox: number, oy: number) => {
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        const border = x === 0 || x === 4 || y === 0 || y === 4;
        const center = x === 2 && y === 2;
        grid[oy + y][ox + x] = border || center;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(size - 5, 0);
  drawFinder(0, size - 5);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inTopLeft = x < 6 && y < 6;
      const inTopRight = x >= size - 6 && y < 6;
      const inBottomLeft = x < 6 && y >= size - 6;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      hash ^= (x * 31 + y * 17) & 0xff;
      hash = Math.imul(hash, 16777619) >>> 0;
      grid[y][x] = hash % 2 === 0;
    }
  }
  return grid;
}

export function MemberQrPassModal({
  member,
  todayIso,
  onClose,
}: MemberQrPassModalProps) {
  const status = getMemberStatus(member, todayIso);
  const matrix = useMemo(
    () => buildDeterministicMatrix(`${member.code}-${member.phone}`),
    [member.code, member.phone]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="animate-view-enter relative w-full max-w-sm overflow-hidden rounded-3xl border border-white/15 bg-[#10131b] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top metallic lime header */}
        <div className="bg-gradient-to-br from-[#d4f82d] via-[#c7ee24] to-emerald-400 px-5 py-4 text-[#07090d]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#07090d] text-[11px] font-extrabold text-[#d4f82d]">
                NG
              </div>
              <div>
                <p className="text-[10px] font-extrabold tracking-[0.14em] uppercase">
                  National Gym Gomia
                </p>
                <p className="text-[10px] font-semibold opacity-75">
                  Digital Member Pass
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close member pass"
              className="rounded-full bg-[#07090d]/10 p-1.5 text-[#07090d] transition hover:bg-[#07090d]/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Pass Body */}
        <div className="space-y-5 p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1a202c] text-sm font-bold text-[#d4f82d] ring-1 ring-white/10">
                {getInitials(member.name)}
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{member.name}</h3>
                <p className="tabular-nums text-xs font-medium text-slate-400">
                  ID #{member.code}
                </p>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                status.isActive
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-400'
              }`}
            >
              <CheckCircle2 className="h-3 w-3" />
              {status.isActive ? 'Verified' : status.label}
            </span>
          </div>

          {/* Crisp QR Container */}
          <div className="flex flex-col items-center rounded-2xl border border-white/[0.08] bg-white p-5">
            <svg
              viewBox="0 0 15 15"
              className="h-44 w-44"
              shapeRendering="crispEdges"
              aria-label={`QR Code for ${member.code}`}
            >
              <rect width="15" height="15" fill="#ffffff" />
              {matrix.map((row, y) =>
                row.map((on, x) =>
                  on ? (
                    <rect
                      key={`${x}-${y}`}
                      x={x}
                      y={y}
                      width="1"
                      height="1"
                      fill="#07090d"
                    />
                  ) : null
                )
              )}
            </svg>
            <p className="mt-3 tabular-nums text-[11px] font-bold tracking-[0.18em] text-[#07090d] uppercase">
              {member.code} • GOMIA DESK
            </p>
          </div>

          {/* Metadata Strip */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/[0.07] bg-[#151923] p-3 text-xs">
            <div>
              <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                Plan
              </p>
              <p className="mt-0.5 font-semibold text-white">
                {member.planName ?? 'No Plan'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                Valid Till
              </p>
              <p className="mt-0.5 tabular-nums font-semibold text-[#d4f82d]">
                {member.planEndsAt ? formatHumanDate(member.planEndsAt) : '—'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-emerald-400" />
              Gomia Main Branch
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3 w-3 text-[#d4f82d]" />
              Offline Pass Ready
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
