import HeroSection from "@/components/home/HeroSection";
import SchoolCards from "@/components/home/SchoolCards";
import WelcomeSection from "@/components/home/WelcomeSection";
import BenefitsSection from "@/components/shared/BenefitsSection";
import OurSchoolsTabs from "@/components/home/OurSchoolsTabs";
import OurTeamSection from "@/components/shared/OurTeamSection";
import BlogPostsSection from "@/components/shared/BlogPostsSection";
import EnrolCTA from "@/components/shared/EnrolCTA";
import ContactStrip from "@/components/shared/ContactStrip";
import { buildHomeSchema, buildPageMetadata, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/seo/site";

export const metadata = buildPageMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: "/",
});

export default function HomePage() {
  const schema = buildHomeSchema();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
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
