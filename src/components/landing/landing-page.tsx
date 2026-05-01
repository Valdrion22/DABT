'use client';

import { LandingNav } from './landing-nav';
import { HeroSection } from './sections/hero-section';
import { TrustSection } from './sections/trust-section';
import { AudienceSection } from './sections/audience-section';
import { FeaturesSection } from './sections/features-section';
import { SafetySection } from './sections/safety-section';
import { ExperienceSection } from './sections/experience-section';
import { FinalCTASection } from './sections/final-cta-section';
import { FooterSection } from './sections/footer-section';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "'Inter', 'IBM Plex Sans Arabic', sans-serif" }}>
      <HeroSection />
      <TrustSection />
      <AudienceSection />
      <FeaturesSection />
      <SafetySection />
      <ExperienceSection />
      <FinalCTASection />
      <FooterSection />
      <LandingNav />
    </div>
  );
}
