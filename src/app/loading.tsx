import { FlexLogo } from '@/components/ui/FlexLogo';

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading Flex"
      className="flex min-h-screen flex-col items-center justify-center bg-[#1C1B1D] px-6"
    >
      <FlexLogo size="lg" />
      <div className="mt-5 h-1.5 w-44 overflow-hidden rounded-full bg-[#2C2B2F]">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-[#356BF0] via-[#D3A6F7] to-[#E6197F]" />
      </div>
    </div>
  );
}
