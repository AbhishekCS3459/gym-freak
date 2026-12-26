import { AlertTriangle, Dumbbell, RefreshCw } from 'lucide-react';
import { PillButton } from './PillButton';

export function CardSkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading content"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-48 animate-pulse rounded-[22px] border border-white/[0.06] bg-[#2C2B2F]/80 p-5"
        >
          <div className="h-3 w-20 rounded-full bg-white/10" />
          <div className="mt-3 h-6 w-40 rounded-lg bg-white/10" />
          <div className="mt-8 flex flex-col gap-2">
            <div className="h-5 w-24 rounded-full bg-white/[0.08]" />
            <div className="h-5 w-20 rounded-full bg-white/[0.08]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[24px] border border-white/[0.08] bg-[#2C2B2F]/70 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#356BF0]/15 text-[#7AA2FF]">
        <Dumbbell className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="font-heading mt-4 text-lg font-bold text-white">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-[#A9A8B0]">{description}</p>
      {actionLabel && onAction && (
        <PillButton onClick={onAction} className="mt-5" size="sm">
          {actionLabel}
        </PillButton>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-[24px] border border-[#E6197F]/35 bg-[#E6197F]/10 px-6 py-10 text-center"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6197F]/20 text-[#FF7AB8]">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="font-heading mt-4 text-lg font-bold text-white">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#A9A8B0]">{message}</p>
      {onRetry && (
        <PillButton onClick={onRetry} variant="secondary" size="sm" className="mt-5">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Try again
        </PillButton>
      )}
    </div>
  );
}
