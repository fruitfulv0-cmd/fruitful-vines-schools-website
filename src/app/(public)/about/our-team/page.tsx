import TeamPageHero from "@/components/about/TeamPageHero";
import GoverningBoard from "@/components/about/GoverningBoard";
import ProprietorsSection from "@/components/about/ProprietorsSection";
import SchoolManagement from "@/components/about/SchoolManagement";
import TeamIntro from "@/components/about/TeamIntro";
import { buildPageMetadata } from "@/lib/seo/site";

export const metadata = buildPageMetadata({
  title: "Our Team | Fruitful Vines Schools Ibadan",
  description:
    "Meet the governing board, proprietors, and school management team behind Fruitful Vines Schools in Akobo, Ibadan.",
  path: "/about/our-team",
});

export default function OurTeamPage() {
    return (
        <>
            <TeamPageHero />
            <GoverningBoard />
            <ProprietorsSection />
            <SchoolManagement />
            <TeamIntro />
        </>
    );
}
