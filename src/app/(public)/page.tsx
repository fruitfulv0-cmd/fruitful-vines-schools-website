import HeroSection from "@/components/home/HeroSection";
import SchoolCards from "@/components/home/SchoolCards";
import WelcomeSection from "@/components/home/WelcomeSection";
import BenefitsSection from "@/components/shared/BenefitsSection";
import OurSchoolsTabs from "@/components/home/OurSchoolsTabs";
import OurTeamSection from "@/components/shared/OurTeamSection";
import BlogPostsSection from "@/components/shared/BlogPostsSection";
import EnrolCTA from "@/components/shared/EnrolCTA";
import ContactStrip from "@/components/shared/ContactStrip";

export const metadata = {
  title: "Fruitful Vines School - Excellence in Education",
  description:
    "A citadel of learning that provides world-class and all-round education with emphasis on academic and moral excellence.",
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <SchoolCards />
      <WelcomeSection />
      <BenefitsSection />
      <OurSchoolsTabs />
      <OurTeamSection />
      <BlogPostsSection />
      <EnrolCTA />
      <ContactStrip />
    </>
  );
}
