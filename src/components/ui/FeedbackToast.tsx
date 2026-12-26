'use client';

import { CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';

const TOAST_EVENT = 'flex:toast';

export function showFlexToast(message: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<string>(TOAST_EVENT, { detail: message }));
}

export function FeedbackToast() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let timer: number | undefined;

    const handler = (event: Event) => {
      const custom = event as CustomEvent<string>;
      setMessage(custom.detail);
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => setMessage(null), 2400);
    };

    window.addEventListener(TOAST_EVENT, handler);
    return () => {
      window.removeEventListener(TOAST_EVENT, handler);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed top-[calc(env(safe-area-inset-top)+60px)] left-1/2 z-50 -translate-x-1/2 px-4 min-[900px]:top-6"
    >
      <div className="flex-liquid-glass animate-flex-enter inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white">
        <CheckCircle2 className="h-4 w-4 text-[#30D158]" aria-hidden="true" />
        <span>{message}</span>
      </div>
    </div>
  );
}
