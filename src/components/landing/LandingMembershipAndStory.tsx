'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Smartphone } from 'lucide-react';
import { VERIFIED_PLANS } from '../../config/gymConfig';

interface LandingMembershipAndStoryProps {
  onSelectPlan: (planName: string) => void;
  onOpenMemberPortal: () => void;
}

export function LandingMembershipAndStory({
  onSelectPlan,
  onOpenMemberPortal,
}: LandingMembershipAndStoryProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <>
      {/* Section 9: Membership */}
      <section
        id="membership"
        className="studio-canvas border-t border-white/[0.09] py-20 sm:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#D6FF27] uppercase">
                INVEST IN YOURSELF
              </p>
              <h2 className="font-display mt-3 text-3xl leading-[1.02] font-bold tracking-tight text-[#F5F7F2] uppercase sm:text-5xl">
                YOUR FITNESS JOURNEY STARTS
                <br />
                WITH ONE DECISION.
              </h2>
            </div>

            <p className="max-w-xs text-xs leading-relaxed text-[#A1A99F]">
              Transparent membership durations. Contact our Gomia front desk or
              enquire on WhatsApp for current fee details.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {VERIFIED_PLANS.map((plan, idx) => (
              <motion.div
                key={plan.id}
                initial={shouldReduceMotion ? undefined : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                className="surface-card-interactive flex flex-col justify-between rounded-2xl p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold tracking-[0.14em] text-[#D6FF27] uppercase">
                      {plan.durationLabel}
                    </span>
                    <span className="rounded-full border border-white/10 bg-[#101310] px-2.5 py-0.5 text-[11px] font-medium text-[#A1A99F]">
                      National Gym Gomia
                    </span>
                  </div>

                  <h3 className="font-display mt-4 text-2xl font-bold text-[#F5F7F2]">
                    {plan.name}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#A1A99F]">
                    {plan.summary}
                  </p>

                  <div className="mt-6 border-y border-white/[0.09] py-5">
                    <p className="font-display text-2xl font-bold text-[#F5F7F2]">
                      {plan.priceLabel}
                    </p>
                    <p className="mt-1 text-xs text-[#747D73]">
                      Enquire via WhatsApp or front desk
                    </p>
                  </div>

                  <ul className="mt-6 space-y-3">
                    {plan.highlights.map((hl) => (
                      <li
                        key={hl}
                        className="flex items-start gap-2.5 text-sm text-[#F5F7F2]"
                      >
                        <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#D6FF27]/15 text-[#D6FF27]">
                          <Check className="h-3 w-3" strokeWidth={2.5} />
                        </span>
                        <span className="text-[#A1A99F]">{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlan(plan.name)}
                  className="group mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D6FF27] py-3.5 text-xs font-bold tracking-[0.08em] text-[#080A0A] uppercase transition hover:bg-[#B9E91B]"
                >
                  <span>Join Now</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 10: Brand Story / Motivation (No fabricated testimonials) */}
      <section className="border-t border-slate-400/15 bg-[#141c26] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <motion.div
              initial={shouldReduceMotion ? undefined : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7"
            >
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#D6FF27] uppercase">
                THE MINDSET
              </p>
              <h2 className="font-display mt-3 text-3xl leading-[1.02] font-bold tracking-tight text-[#F5F7F2] uppercase sm:text-5xl lg:text-6xl">
                THE BEST PROJECT YOU&apos;LL EVER WORK ON IS{' '}
                <span className="text-[#D6FF27]">YOU.</span>
              </h2>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A1A99F]">
                Real change isn&apos;t built in a single workout—it&apos;s earned in the
                quiet reps on days you almost stayed home. Built for Gomia&apos;s
                lifters, students, and working professionals, National Gym Gomia
                pairs a serious training floor with an installable Member App to
                log every check-in streak and daily meal.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onOpenMemberPortal}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#151A17] px-6 py-3 text-xs font-bold tracking-[0.06em] text-[#F5F7F2] uppercase transition hover:border-[#D6FF27]/60 hover:text-[#D6FF27]"
                >
                  <Smartphone className="h-4 w-4 text-[#D6FF27]" />
                  <span>Open Member Portal</span>
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.65 }}
              className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#151A17] lg:col-span-5"
            >
              <img
                src="/images/athlete-biceps.jpg"
                alt="National Gym Gomia athlete flexing under the gym ceiling lights"
                loading="lazy"
                className="aspect-[3/4] w-full object-cover object-top"
              />
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
