import { LandingNavbar } from "../../components/Landing/LandingNavbar";
import { HeroSection } from "../../components/Landing/HeroSection";
import { FeaturesSection } from "../../components/Landing/FeaturesSection";
import { HowItWorksSection } from "../../components/Landing/HowItWorksSection";
import { CopyrightFooter } from "../../components/common/CopyrightFooter";

interface LandingPageProps {
  onStartApp: () => void;
}

export function LandingPage({ onStartApp }: LandingPageProps) {
  return (
    <div className="animate-fade-in min-h-screen bg-[#FBFDFF] text-[#1E293B]">
      <LandingNavbar onStartApp={onStartApp} />
      <HeroSection onStartApp={onStartApp} />
      <FeaturesSection />
      <HowItWorksSection onStartApp={onStartApp} />
      <CopyrightFooter className="bg-[#F3F8FE]" />
    </div>
  );
}
