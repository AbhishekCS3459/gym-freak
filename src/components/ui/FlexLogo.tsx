import { ChevronsRight } from 'lucide-react';

interface FlexLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function FlexLogo({ size = 'md', className = '' }: FlexLogoProps) {
  const sizeClasses = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl',
  }[size];

  const iconSizes = {
    sm: 'h-5 w-5',
    md: 'h-6 w-6',
    lg: 'h-7 w-7',
  }[size];

  return (
    <span
      className={`font-heading inline-flex items-center font-extrabold tracking-tight text-white ${sizeClasses} ${className}`}
    >
      <span>Flex</span>
      <ChevronsRight
        className={`${iconSizes} -ml-0.5 text-[#356BF0]`}
        strokeWidth={3}
        aria-hidden="true"
      />
    </span>
  );
}
