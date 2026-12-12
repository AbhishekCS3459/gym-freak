'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Download, Menu, User, X } from 'lucide-react';
import { GYM_CONFIG } from '../../config/gymConfig';
import type { PwaInstallState } from '../../hooks/usePwaInstall';

interface LandingNavbarProps {
  onMemberLogin: () => void;
  onJoinNow: (planName?: string) => void;
  pwa: PwaInstallState;
}

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'promises', label: 'Promises' },
  { id: 'membership', label: 'Membership' },
  { id: 'contact', label: 'Contact' },
] as const;

export function LandingNavbar({
  onMemberLogin,
  onJoinNow,
  pwa,
}: LandingNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 pt-safe ${
          scrolled
            ? 'border-b border-slate-400/20 bg-[#0e131a]/88 backdrop-blur-xl'
            : 'border-b border-transparent bg-gradient-to-b from-[#0e131a]/75 to-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Left: NG Brand Mark + Wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home');
            }}
            className="flex min-w-0 flex-1 items-center gap-2.5 group lg:flex-initial"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#D6FF27] font-display text-xs font-bold tracking-tight text-[#080A0A] transition group-hover:bg-[#B9E91B] sm:h-9 sm:w-9">
              {GYM_CONFIG.shortMark}
            </div>
            <span className="font-display truncate text-[11px] font-bold tracking-[0.12em] text-[#F5F7F2] uppercase sm:text-sm sm:tracking-[0.16em]">
              {GYM_CONFIG.brandName}
            </span>
          </a>

          {/* Center: Desktop Anchors */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            {NAV_LINKS.map((link) => {
              const active = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(link.id);
                  }}
                  className={`relative py-1 text-xs font-medium tracking-[0.06em] uppercase transition ${
                    active
                      ? 'text-[#F5F7F2]'
                      : 'text-[#A1A99F] hover:text-[#F5F7F2]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#D6FF27]"
                      transition={{ duration: 0.25 }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right: Actions */}
          <div className="hidden items-center gap-3 lg:flex">
            {!pwa.isStandalone && (
              <button
                type="button"
                onClick={() => void pwa.triggerInstall()}
                title="Install National Gym Gomia Mobile App"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#151A17]/80 px-3 py-2 text-xs font-medium text-[#A1A99F] transition hover:border-[#D6FF27]/40 hover:text-[#D6FF27]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>App</span>
              </button>
            )}

            <button
              type="button"
              onClick={onMemberLogin}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] px-4 py-2 text-xs font-semibold tracking-wide text-[#F5F7F2] transition hover:border-white/30 hover:bg-white/[0.04]"
            >
              <User className="h-3.5 w-3.5 text-[#D6FF27]" />
              <span>Member Login</span>
            </button>

            <button
              type="button"
              onClick={() => onJoinNow()}
              className="rounded-full bg-[#D6FF27] px-5 py-2 text-xs font-bold tracking-[0.06em] text-[#080A0A] uppercase transition hover:bg-[#B9E91B] active:scale-[0.98]"
            >
              Join Now
            </button>
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => onJoinNow()}
              className="hidden rounded-full bg-[#D6FF27] px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-[#080A0A] uppercase sm:inline-flex"
            >
              Join Now
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#101310]/85 text-[#F5F7F2]"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-full w-full max-w-xs flex-col justify-between border-l border-white/[0.09] bg-[#080A0A] p-6 pt-safe pb-safe"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-white/[0.08]">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D6FF27] font-display text-xs font-bold text-[#080A0A]">
                      NG
                    </div>
                    <span className="font-display text-xs font-bold tracking-[0.14em] uppercase">
                      National Gym Gomia
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="rounded-full border border-white/10 p-2 text-[#A1A99F] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-2">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.id}
                      href={`#${link.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(link.id);
                      }}
                      className={`rounded-xl px-3 py-3 font-display text-lg font-semibold transition ${
                        activeSection === link.id
                          ? 'bg-[#151A17] text-[#D6FF27]'
                          : 'text-[#F5F7F2] hover:bg-white/[0.04]'
                      }`}
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="space-y-2.5 border-t border-white/[0.08] pt-5">
                {!pwa.isStandalone && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      void pwa.triggerInstall();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#151A17] py-3 text-xs font-semibold text-[#F5F7F2]"
                  >
                    <Download className="h-4 w-4 text-[#D6FF27]" />
                    <span>Install Mobile App</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onMemberLogin();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-3 text-xs font-semibold text-[#F5F7F2]"
                >
                  <User className="h-4 w-4 text-[#D6FF27]" />
                  <span>Member Login</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onJoinNow();
                  }}
                  className="w-full rounded-xl bg-[#D6FF27] py-3.5 text-xs font-bold tracking-[0.08em] text-[#080A0A] uppercase"
                >
                  Join Now
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
