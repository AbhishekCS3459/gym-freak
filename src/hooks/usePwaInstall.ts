'use client';

import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type SwStatus = 'checking' | 'active' | 'insecure' | 'unsupported';

export interface PwaInstallState {
  isStandalone: boolean;
  isIos: boolean;
  isSecureContext: boolean;
  swStatus: SwStatus;
  canPromptInstall: boolean;
  isOnline: boolean;
  installDismissed: boolean;
  showInstallGuide: boolean;
  setShowInstallGuide: (v: boolean) => void;
  dismissBanner: () => void;
  triggerInstall: () => Promise<'accepted' | 'dismissed' | 'guide'>;
}

export function usePwaInstall(): PwaInstallState {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [isSecureContext, setIsSecureContext] = useState(
    typeof window !== 'undefined' ? window.isSecureContext : true
  );
  const [swStatus, setSwStatus] = useState<SwStatus>('checking');
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [installDismissed, setInstallDismissed] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  useEffect(() => {
    setIsSecureContext(window.isSecureContext);

    const checkStandalone = () => {
      const mediaStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const iosStandalone = Boolean(
        (window.navigator as Navigator & { standalone?: boolean }).standalone
      );
      setIsStandalone(mediaStandalone || iosStandalone);
    };

    checkStandalone();

    const ua = window.navigator.userAgent;
    const iosDevice =
      /iPhone|iPad|iPod/i.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIos(iosDevice);

    // Check Service Worker readiness for installability diagnostics
    if (!window.isSecureContext) {
      setSwStatus('insecure');
    } else if (!('serviceWorker' in navigator)) {
      setSwStatus('unsupported');
    } else {
      navigator.serviceWorker.ready
        .then(() => setSwStatus('active'))
        .catch(() => setSwStatus('unsupported'));
    }

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    mediaQuery.addEventListener?.('change', checkStandalone);

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      setShowInstallGuide(false);
    };

    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      mediaQuery.removeEventListener?.('change', checkStandalone);
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const dismissBanner = useCallback(() => {
    setInstallDismissed(true);
  }, []);

  const triggerInstall = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      return choice.outcome;
    }
    setShowInstallGuide(true);
    return 'guide';
  }, [deferredPrompt]);

  return {
    isStandalone,
    isIos,
    isSecureContext,
    swStatus,
    canPromptInstall: Boolean(deferredPrompt),
    isOnline,
    installDismissed,
    showInstallGuide,
    setShowInstallGuide,
    dismissBanner,
    triggerInstall,
  };
}
