'use client';

import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Apple HIG-aligned Sheet:
 * - Bottom sheet with 36x5px grabber & swipe-down-to-dismiss on mobile
 * - Centered form sheet on desktop (min-[900px])
 * - Escape key & backdrop click dismissal
 */
export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: SheetProps) {
  const dragStartY = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="flex-sheet-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-sm min-[900px]:items-center min-[900px]:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          dragStartY.current = e.touches[0]?.clientY ?? null;
        }}
        onTouchEnd={(e) => {
          if (dragStartY.current === null) return;
          const endY = e.changedTouches[0]?.clientY ?? dragStartY.current;
          if (endY - dragStartY.current > 64) {
            onClose();
          }
          dragStartY.current = null;
        }}
        className="animate-flex-enter w-full max-w-lg overflow-hidden rounded-t-[24px] border border-white/10 bg-[#2C2B2F] shadow-2xl pb-safe min-[900px]:rounded-[24px]"
      >
        {/* Mobile Sheet Grabber (36x5px per Apple Web Build Track) */}
        <div className="pt-2.5 min-[900px]:hidden" aria-hidden="true">
          <div className="mx-auto h-[5px] w-[36px] rounded-full bg-white/25" />
        </div>

        {/* Sheet Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-5 pt-4 pb-4 sm:px-6">
          <div>
            {subtitle && (
              <p className="text-xs font-semibold tracking-wide text-[#D3A6F7] uppercase">
                {subtitle}
              </p>
            )}
            <h2
              id="flex-sheet-title"
              className="font-heading mt-0.5 text-xl font-extrabold text-white"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sheet"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1C1B1D] text-[#A9A8B0] transition hover:text-white active:scale-95"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[68vh] overflow-y-auto px-5 py-5 sm:px-6">
          {children}
        </div>

        {/* Optional Footer Actions */}
        {footer && (
          <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] bg-[#1C1B1D]/55 px-5 py-4 sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
