'use client';

import { useState } from 'react';
import type { PwaInstallState } from '../../hooks/usePwaInstall';
import { LandingNavbar } from './LandingNavbar';
import { LandingHero } from './LandingHero';
import { LandingAbout } from './LandingAbout';
import { LandingFacilities } from './LandingFacilities';
import { LandingTrainingAndWhy } from './LandingTrainingAndWhy';
import { LandingAppSolutions } from './LandingAppSolutions';
import { LandingMembershipAndStory } from './LandingMembershipAndStory';
import { LandingGallery } from './LandingGallery';
import { LandingLocationAndFooter } from './LandingLocationAndFooter';
import { JoinEnquiryModal } from './JoinEnquiryModal';
import { PwaInstallBanner } from '../PwaInstallBanner';

interface LandingPageProps {
  onMemberLogin: () => void;
  pwa: PwaInstallState;
}

export function LandingPage({ onMemberLogin, pwa }: LandingPageProps) {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | undefined>(undefined);
  const [selectedGoal, setSelectedGoal] = useState<string | undefined>(undefined);

  const openEnquiry = (opts?: { plan?: string; goal?: string }) => {
    setSelectedPlan(opts?.plan);
    setSelectedGoal(opts?.goal);
    setEnquiryOpen(true);
  };

  const scrollToAbout = () => {
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="studio-canvas min-h-screen overflow-x-clip text-[#F8FAFC]">
      <LandingNavbar
        onMemberLogin={onMemberLogin}
        onJoinNow={(planName) => openEnquiry({ plan: planName })}
        pwa={pwa}
      />

      <main>
        <LandingHero
          onJoinGym={() => openEnquiry()}
          onExploreGym={scrollToAbout}
        />

        <LandingAbout />

        <LandingFacilities
          onEnquireFacility={(facility) =>
            openEnquiry({ goal: `${facility} Enquiry` })
          }
        />

        <LandingTrainingAndWhy
          onSelectGoal={(goal) => openEnquiry({ goal })}
        />

        <LandingAppSolutions
          onOpenMemberPortal={onMemberLogin}
          onEnquireNow={() => openEnquiry()}
        />

        <LandingMembershipAndStory
          onSelectPlan={(plan) => openEnquiry({ plan })}
          onOpenMemberPortal={onMemberLogin}
        />

        <LandingGallery />

        <LandingLocationAndFooter
          onStartJourney={() => openEnquiry()}
          onTalkWhatsApp={() => openEnquiry()}
          onMemberLogin={onMemberLogin}
        />
      </main>

      {/* PWA Install Guide Modal (accessible from Navbar / Install button) */}
      <PwaInstallBanner pwa={pwa} modalOnly />

      <JoinEnquiryModal
        open={enquiryOpen}
        initialPlan={selectedPlan}
        initialGoal={selectedGoal}
        onClose={() => setEnquiryOpen(false)}
        onOpenMemberPortal={onMemberLogin}
      />
    </div>
  );
}
