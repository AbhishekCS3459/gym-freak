'use client';

import {
  AlertCircle,
  CheckCircle2,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import type { PwaInstallState } from '../hooks/usePwaInstall';

interface PwaInstallBannerProps {
  pwa: PwaInstallState;
  modalOnly?: boolean;
}

export function PwaInstallBanner({ pwa, modalOnly = false }: PwaInstallBannerProps) {
  const showFloatingPrompt = !modalOnly && !pwa.isStandalone && !pwa.installDismissed;

  return (
    <>
      {showFloatingPrompt && (
        <div className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#d4f82d]/30 bg-[#141a10]/95 px-4 py-2.5 shadow-lg sm:mx-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#d4f82d] text-[#07090d]">
              <Smartphone className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">
                Install NG Gomia App
              </p>
              <p className="truncate text-[11px] text-slate-300/80">
                {pwa.canPromptInstall
                  ? 'Ready for 1-tap mobile & desktop install'
                  : '1-tap check-in & offline access on mobile'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void pwa.triggerInstall()}
              className="inline-flex items-center gap-1 rounded-xl bg-[#d4f82d] px-2.5 py-1.5 text-[11px] font-bold text-[#07090d] transition hover:brightness-105 active:scale-95"
            >
              <Download className="h-3 w-3" />
              Install
            </button>
            <button
              type="button"
              onClick={pwa.dismissBanner}
              aria-label="Dismiss install banner"
              className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Install Guide / Diagnostics Modal */}
      {pwa.showInstallGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => pwa.setShowInstallGuide(false)}
        >
          <div
            className="animate-view-enter w-full max-w-sm rounded-3xl border border-white/10 bg-[#12151c] p-5 shadow-2xl pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d4f82d] text-xs font-extrabold text-[#07090d]">
                  NG
                </div>
                <h3 className="text-sm font-bold text-white">
                  {pwa.isIos ? 'Install on iPhone / iPad' : 'Install NG Gomia App'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => pwa.setShowInstallGuide(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!pwa.isSecureContext ? (
              <div className="mt-3.5 space-y-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                <div className="flex items-center gap-2 font-semibold text-amber-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>HTTPS Required on Mobile Network</span>
                </div>
                <p className="leading-relaxed text-amber-100/85">
                  Android &amp; iOS browsers block app installation over plain{' '}
                  <code className="rounded bg-black/30 px-1 py-0.5">http://192.168...</code>{' '}
                  LAN URLs. Open via <strong className="text-white">HTTPS</strong>{' '}
                  (e.g. deployed URL or Cloudflare/ngrok tunnel) or{' '}
                  <code className="rounded bg-black/30 px-1 py-0.5">localhost</code>.
                </p>
              </div>
            ) : pwa.isIos ? (
              <>
                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  Install <strong className="text-white">National Gym Gomia</strong> as a
                  standalone app on your Home Screen:
                </p>

                <ol className="mt-3.5 space-y-2.5 text-xs text-slate-200">
                  <li className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-[#161a23] px-3 py-2.5">
                    <Share className="h-4 w-4 shrink-0 text-[#d4f82d]" />
                    <span>
                      Tap the <strong>Share</strong> button in Safari&apos;s toolbar
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-[#161a23] px-3 py-2.5">
                    <PlusSquare className="h-4 w-4 shrink-0 text-[#d4f82d]" />
                    <span>
                      Scroll down and tap <strong>Add to Home Screen</strong>
                    </span>
                  </li>
                </ol>
              </>
            ) : (
              <>
                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  Install <strong className="text-white">National Gym Gomia</strong> directly
                  from your browser:
                </p>

                <ol className="mt-3.5 space-y-2.5 text-xs text-slate-200">
                  <li className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-[#161a23] px-3 py-2.5">
                    <MoreVertical className="h-4 w-4 shrink-0 text-[#d4f82d]" />
                    <span>
                      Open browser menu (<strong>⋮</strong>) or click the{' '}
                      <strong>Install</strong> icon in the address bar
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-[#161a23] px-3 py-2.5">
                    <Download className="h-4 w-4 shrink-0 text-[#d4f82d]" />
                    <span>
                      Tap <strong>Install app</strong> / <strong>Add to Home screen</strong>
                    </span>
                  </li>
                </ol>
              </>
            )}

            <div className="mt-3 flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0e1118] px-3 py-2 text-[11px]">
              <span className="text-slate-400">PWA Service Worker</span>
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  pwa.swStatus === 'active' ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                <CheckCircle2 className="h-3 w-3" />
                {pwa.swStatus === 'active'
                  ? 'Active & Offline Ready'
                  : pwa.swStatus === 'insecure'
                  ? 'Requires HTTPS'
                  : pwa.swStatus === 'checking'
                  ? 'Initializing...'
                  : 'Unsupported Browser'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => pwa.setShowInstallGuide(false)}
              className="mt-4 w-full rounded-xl bg-[#d4f82d] py-2.5 text-xs font-bold text-[#07090d]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
