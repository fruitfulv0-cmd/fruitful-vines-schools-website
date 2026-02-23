import TeamPageHero from "@/components/about/TeamPageHero";
import GoverningBoard from "@/components/about/GoverningBoard";
import ProprietorsSection from "@/components/about/ProprietorsSection";
import SchoolManagement from "@/components/about/SchoolManagement";
import TeamIntro from "@/components/about/TeamIntro";

export const metadata = {
    title: "Our Team – Fruitful Vines Schools",
    description:
        "Meet the governing board, proprietors, and school management team behind Fruitful Vines Schools.",
};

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
