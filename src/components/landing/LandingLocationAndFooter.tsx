'use client';

import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { GYM_CONFIG } from '../../config/gymConfig';

interface LandingLocationAndFooterProps {
  onStartJourney: () => void;
  onTalkWhatsApp: () => void;
  onMemberLogin: () => void;
}

export function LandingLocationAndFooter({
  onStartJourney,
  onTalkWhatsApp,
  onMemberLogin,
}: LandingLocationAndFooterProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <>
      {/* Section 12: Location & Contact */}
      <section
        id="contact"
        className="border-t border-slate-400/15 bg-[#141c26] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            {/* Contact Details */}
            <div className="lg:col-span-6">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#D6FF27] uppercase">
                YOUR NEXT WORKOUT IS CLOSER THAN YOU THINK.
              </p>
              <h2 className="font-display mt-3 text-3xl leading-[1.02] font-bold tracking-tight text-[#F5F7F2] uppercase sm:text-5xl">
                FIND US.
                <br />
                SHOW UP.
                <br />
                GET STRONGER.
              </h2>

              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3.5 rounded-2xl border border-white/[0.09] bg-[#151A17] p-4">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#D6FF27]" />
                  <div>
                    <p className="font-display text-sm font-bold text-[#F5F7F2]">
                      {GYM_CONFIG.brandName}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#A1A99F]">
                      {GYM_CONFIG.addressLine}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-2xl border border-white/[0.09] bg-[#151A17] p-4">
                    <Phone className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#D6FF27]" />
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-[#747D73] uppercase">
                        Contact
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#F5F7F2]">
                        {GYM_CONFIG.displayPhone}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-2xl border border-white/[0.09] bg-[#151A17] p-4">
                    <Clock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#D6FF27]" />
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-[#747D73] uppercase">
                        Operating Hours
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#F5F7F2]">
                        {GYM_CONFIG.operatingHours}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={GYM_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#D6FF27] px-6 py-3.5 text-xs font-bold tracking-[0.08em] text-[#080A0A] uppercase transition hover:bg-[#B9E91B]"
                >
                  <span>GET DIRECTIONS</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  onClick={onTalkWhatsApp}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#151A17] px-6 py-3.5 text-xs font-bold tracking-[0.08em] text-[#F5F7F2] uppercase transition hover:border-[#00D6A0] hover:text-[#00D6A0]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>TALK TO US ON WHATSAPP</span>
                </button>
              </div>
            </div>

            {/* Clean Location Visual Card */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#151A17]">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#080A0A]">
                  <img
                    src="/images/gomia-montage.jpg"
                    alt="National Gym Gomia training montage in Gomia, Jharkhand"
                    loading="lazy"
                    className="h-full w-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080A0A] via-[#080A0A]/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6FF27]/40 bg-[#080A0A]/80 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#D6FF27] uppercase">
                        <MapPin className="h-3 w-3" />
                        Gomia, Jharkhand
                      </span>
                      <p className="font-display mt-2 text-xl font-bold text-[#F5F7F2]">
                        {GYM_CONFIG.branchLabel}
                      </p>
                    </div>
                    <a
                      href={GYM_CONFIG.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-white/20 bg-[#080A0A]/80 px-4 py-2 text-[11px] font-semibold text-[#F5F7F2] transition hover:border-[#D6FF27] hover:text-[#D6FF27]"
                    >
                      Open Maps
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 13: Final CTA */}
      <section className="relative overflow-hidden border-t border-slate-400/15 bg-[#0e131a] py-24 sm:py-32">
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/images/gomia-montage.jpg"
            alt="National Gym Gomia athletes training montage"
            loading="lazy"
            className="h-full w-full object-cover opacity-55 brightness-[1.05] contrast-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e131a] via-[#0e131a]/60 to-[#0e131a]/75" />
        </div>

        <motion.div
          initial={shouldReduceMotion ? undefined : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.65 }}
          className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6"
        >
          <h2 className="font-display text-4xl leading-[0.96] font-bold tracking-tight text-[#F5F7F2] uppercase sm:text-6xl lg:text-7xl">
            STOP WAITING
            <br />
            FOR THE <span className="text-[#D6FF27]">PERFECT TIME.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#A1A99F] sm:text-base">
            Your journey towards a stronger you starts with the decision to
            begin.
          </p>
          <button
            type="button"
            onClick={onStartJourney}
            className="lime-glow group mt-8 inline-flex items-center gap-2.5 rounded-full bg-[#D6FF27] px-8 py-4 text-xs font-bold tracking-[0.09em] text-[#080A0A] uppercase transition hover:bg-[#B9E91B] active:scale-[0.98]"
          >
            <span>START YOUR FITNESS JOURNEY</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </motion.div>
      </section>

      {/* Section 14: Minimal Footer */}
      <footer className="border-t border-white/[0.09] bg-[#080A0A] py-12 pb-safe">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D6FF27] font-display text-xs font-bold text-[#080A0A]">
                  {GYM_CONFIG.shortMark}
                </div>
                <span className="font-display text-xs font-bold tracking-[0.16em] text-[#F5F7F2] uppercase">
                  {GYM_CONFIG.brandName}
                </span>
              </div>
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#747D73]">
                Strength, discipline, and community in Gomia, Jharkhand. Show up
                every day and track your progress with the National Gym Gomia
                member platform.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 text-xs md:col-span-7 sm:grid-cols-3">
              <div>
                <p className="font-semibold tracking-[0.12em] text-[#F5F7F2] uppercase">
                  Explore
                </p>
                <ul className="mt-3 space-y-2 text-[#A1A99F]">
                  <li>
                    <a href="#home" className="hover:text-[#D6FF27]">
                      Home
                    </a>
                  </li>
                  <li>
                    <a href="#about" className="hover:text-[#D6FF27]">
                      About
                    </a>
                  </li>
                  <li>
                    <a href="#facilities" className="hover:text-[#D6FF27]">
                      Facilities
                    </a>
                  </li>
                  <li>
                    <a href="#membership" className="hover:text-[#D6FF27]">
                      Membership
                    </a>
                  </li>
                  <li>
                    <a href="#contact" className="hover:text-[#D6FF27]">
                      Contact
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-semibold tracking-[0.12em] text-[#F5F7F2] uppercase">
                  Location
                </p>
                <ul className="mt-3 space-y-2 text-[#A1A99F]">
                  <li>{GYM_CONFIG.cityRegion}</li>
                  <li>
                    <a
                      href={GYM_CONFIG.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#D6FF27]"
                    >
                      Google Maps
                    </a>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={onTalkWhatsApp}
                      className="text-left hover:text-[#D6FF27]"
                    >
                      WhatsApp Enquiry
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-semibold tracking-[0.12em] text-[#F5F7F2] uppercase">
                  Members
                </p>
                <ul className="mt-3 space-y-2 text-[#A1A99F]">
                  <li>
                    <button
                      type="button"
                      onClick={onMemberLogin}
                      className="text-left hover:text-[#D6FF27]"
                    >
                      Member Login
                    </button>
                  </li>
                  {GYM_CONFIG.instagramUrl && (
                    <li>
                      <a
                        href={GYM_CONFIG.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#D6FF27]"
                      >
                        Instagram
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/[0.08] pt-6 text-[11px] text-[#747D73] sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} National Gym Gomia. All rights reserved.</p>
            <p>Gomia, Jharkhand, India</p>
          </div>
        </div>
      </footer>
    </>
  );
}
