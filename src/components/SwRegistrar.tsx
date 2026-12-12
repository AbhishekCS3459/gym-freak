'use client';

import { useEffect } from 'react';
import { useGym } from '../context/GymContext';

export function SwRegistrar() {
  const { toastMessage } = useGym();

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator &&
      window.isSecureContext
    ) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .catch(() => {
          // Ignore registration errors in unsupported contexts
        });
    }
  }, []);

  if (!toastMessage) return null;

  return (
    <div className="pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 px-4 md:bottom-8">
      <div className="rounded-full border border-[#D6FF27]/40 bg-[#151A17]/95 px-4 py-2 text-xs font-semibold text-[#D6FF27] shadow-xl backdrop-blur-md">
        {toastMessage}
      </div>
    </div>
  );
}
