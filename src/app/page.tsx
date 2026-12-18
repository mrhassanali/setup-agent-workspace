import { MAIN_CONTENT_ID } from "@/components/common/skip-link";
import { CareCategoriesSection } from "@/components/sections/care-categories";
import { DemoRequestSection } from "@/components/sections/demo-request";
import { FaqSection } from "@/components/sections/faq";
import { FeaturesSection } from "@/components/sections/features";
import { Footer } from "@/components/sections/footer";
import { ForCountiesSection } from "@/components/sections/for-counties";
import { HeroSection } from "@/components/sections/hero";
import { HowItWorksSection } from "@/components/sections/how-it-works";
import { Navbar } from "@/components/sections/navbar";
import { StatsSection } from "@/components/sections/stats";
import { TestimonialsSection } from "@/components/sections/testimonials";

/**
 * Landing page composition. Section order is fixed by the requirements; each
 * section is built in its own file under `src/components/sections/`.
 */
export default function HomePage() {
  return (
    <>
      <Navbar />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="focus:outline-none">
        <HeroSection />
        <StatsSection />
        <FeaturesSection />
        <HowItWorksSection />
        <CareCategoriesSection />
        <ForCountiesSection />
        <TestimonialsSection />
        <FaqSection />
        <DemoRequestSection />
      </main>
      <Footer />
    </>
  );
}
