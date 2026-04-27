'use client';

import { HeroSection } from './sections/hero-section';
import { TrustSection } from './sections/trust-section';
import { FeaturesSection } from './sections/features-section';
import { ExperienceSection } from './sections/experience-section';
import { SafetySection } from './sections/safety-section';
import { BetaSection } from './sections/beta-section';
import { FinalCTASection } from './sections/final-cta-section';
import { LandingNav } from './landing-nav';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white">
      <LandingNav />
      <HeroSection />
      <TrustSection />
      <FeaturesSection />
      <ExperienceSection />
      <SafetySection />
      <BetaSection />
      <FinalCTASection />
    </div>
  );
}
