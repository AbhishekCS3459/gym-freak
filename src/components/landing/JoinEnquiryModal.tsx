'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, MessageCircle, X } from 'lucide-react';
import { GYM_CONFIG, VERIFIED_PLANS } from '../../config/gymConfig';
import { useGym } from '../../context/GymContext';

interface JoinEnquiryModalProps {
  open: boolean;
  initialPlan?: string;
  initialGoal?: string;
  onClose: () => void;
  onOpenMemberPortal: () => void;
}

export function JoinEnquiryModal({
  open,
  initialPlan,
  initialGoal,
  onClose,
  onOpenMemberPortal,
}: JoinEnquiryModalProps) {
  const { addEnquiry, showToast } = useGym();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [plan, setPlan] = useState(initialPlan || 'Quarterly Pro Plan');
  const [goal, setGoal] = useState(initialGoal || 'Strength & Muscle Building');
  const [submitted, setSubmitted] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (initialPlan) setPlan(initialPlan);
    if (initialGoal) setGoal(initialGoal);
    setSubmitted(false);
  }, [initialPlan, initialGoal, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    addEnquiry({
      name: name.trim(),
      phone: phone.trim(),
      plan,
      goal,
    });
    showToast('Enquiry saved to Manager Dashboard');
    setSubmitted(true);
  };

  const whatsappText = encodeURIComponent(
    `Hi National Gym Gomia! My name is ${name || 'a visitor'} (${phone || 'phone pending'}). I want to enquire about the ${plan} for ${goal}.`
  );
  const whatsappUrl = GYM_CONFIG.whatsappDigits
    ? `https://wa.me/${GYM_CONFIG.whatsappDigits}?text=${whatsappText}`
    : `https://wa.me/?text=${whatsappText}`;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 backdrop-blur-md sm:items-center"
          onClick={onClose}
        >
          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-white/[0.12] bg-[#101310] p-6 shadow-2xl pb-safe"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold tracking-[0.18em] text-[#D6FF27] uppercase">
                  National Gym Gomia
                </p>
                <h3 className="font-display mt-1 text-xl font-bold text-[#F5F7F2]">
                  {submitted ? 'Enquiry Saved' : 'Start Your Membership Enquiry'}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close enquiry modal"
                className="rounded-full border border-white/10 p-1.5 text-[#A1A99F] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!submitted ? (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <label className="block">
                  <span className="text-xs font-medium text-[#A1A99F]">
                    Your Name
                  </span>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#080A0A] px-3.5 py-2.5 text-sm text-[#F5F7F2] placeholder:text-[#747D73] outline-none focus:border-[#D6FF27]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#A1A99F]">
                    Mobile Number
                  </span>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit WhatsApp / mobile number"
                    className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#080A0A] px-3.5 py-2.5 text-sm text-[#F5F7F2] placeholder:text-[#747D73] outline-none focus:border-[#D6FF27]"
                  />
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-medium text-[#A1A99F]">
                      Preferred Plan
                    </span>
                    <select
                      value={plan}
                      onChange={(e) => setPlan(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#080A0A] px-3 py-2.5 text-xs text-[#F5F7F2] outline-none focus:border-[#D6FF27]"
                    >
                      {VERIFIED_PLANS.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name} ({p.durationLabel})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-xs font-medium text-[#A1A99F]">
                      Primary Goal
                    </span>
                    <select
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#080A0A] px-3 py-2.5 text-xs text-[#F5F7F2] outline-none focus:border-[#D6FF27]"
                    >
                      <option value="Strength & Muscle Building">
                        Strength &amp; Muscle
                      </option>
                      <option value="General Fitness">General Fitness</option>
                      <option value="Weight Management">Weight Management</option>
                    </select>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#D6FF27] py-3 text-xs font-bold tracking-[0.08em] text-[#080A0A] uppercase transition hover:bg-[#B9E91B]"
                >
                  Request Membership Callback
                </button>
              </form>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-[#00D6A0]/30 bg-[#00D6A0]/10 p-4 text-xs leading-relaxed text-[#F5F7F2]">
                  <div className="flex items-center gap-2 font-semibold text-[#00D6A0]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Thanks, {name}!</span>
                  </div>
                  <p className="mt-1.5 text-[#A1A99F]">
                    Your enquiry for <strong className="text-white">{plan}</strong>{' '}
                    ({goal}) has been recorded. Send it directly on WhatsApp or visit
                    our Gomia desk for current pricing.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D6FF27] py-3 text-xs font-bold tracking-[0.06em] text-[#080A0A] uppercase transition hover:bg-[#B9E91B]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send Enquiry on WhatsApp
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenMemberPortal();
                    }}
                    className="w-full rounded-full border border-white/15 py-2.5 text-xs font-semibold text-[#F5F7F2] transition hover:bg-white/[0.04]"
                  >
                    Already a member? Open Member Login
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
