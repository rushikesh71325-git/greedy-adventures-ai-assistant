import { BlogSection } from "@/components/BlogSection";
import { DestinationsSection } from "@/components/DestinationsSection";
import { ExperiencesSection } from "@/components/ExperiencesSection";
import { FinaleSection } from "@/components/FinaleSection";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { LearnSection } from "@/components/LearnSection";
import { MemoriesSection } from "@/components/MemoriesSection";
import { WhySection } from "@/components/WhySection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <main id="main">
        <DestinationsSection />
        <WhySection />
        <ExperiencesSection />
        <LearnSection />
        <MemoriesSection />
        <BlogSection />
        <FinaleSection>
          <Footer />
        </FinaleSection>
      </main>
    </>
  );
}
