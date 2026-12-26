import { ChevronsRight, Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: ReactNode;
}

export function PillButton({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}: PillButtonProps) {
  const variantClasses = {
    primary:
      'bg-[#356BF0] text-white hover:bg-[#487BF5] shadow-[0_10px_28px_-10px_rgba(53,107,240,0.65)]',
    secondary:
      'bg-[#2C2B2F] text-white border border-white/10 hover:bg-[#38373D]',
    ghost:
      'bg-transparent text-[#A9A8B0] hover:bg-white/[0.08] hover:text-white',
    danger:
      'bg-[#C9126D] text-white hover:bg-[#D91B79] shadow-[0_8px_22px_-10px_rgba(201,18,109,0.7)]',
  }[variant];

  const sizeClasses = {
    sm: 'min-h-[44px] px-4 text-xs sm:min-h-[40px] flex-hit-expand',
    md: 'min-h-[44px] px-5 text-sm',
    lg: 'min-h-[52px] px-6 text-base',
  }[size];

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex min-w-[44px] items-center justify-center gap-2 rounded-full font-semibold transition-[transform,opacity,background-color] duration-150 ease-out active:scale-[0.97] active:opacity-85 disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses} ${sizeClasses} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

interface GetStartedButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
}

export function GetStartedButton({
  label = 'Get Started',
  className = '',
  type = 'button',
  ...props
}: GetStartedButtonProps) {
  return (
    <button
      type={type}
      className={`group relative inline-flex h-14 min-h-[44px] min-w-[220px] items-center justify-center rounded-full bg-[#356BF0] pr-8 pl-14 text-base font-bold text-white shadow-[0_14px_34px_-10px_rgba(53,107,240,0.75)] transition-[transform,opacity,background-color] duration-150 ease-out hover:bg-[#487BF5] active:scale-[0.97] active:opacity-90 ${className}`}
      {...props}
    >
      <span
        aria-hidden="true"
        className="absolute left-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#356BF0] shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5"
      >
        <ChevronsRight className="h-5 w-5" strokeWidth={2.75} />
      </span>
      <span>{label}</span>
    </button>
  );
}
