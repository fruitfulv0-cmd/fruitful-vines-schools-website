import { siteMedia } from "@/lib/media/assetLinks";
import ProfileCard from "./ProfileCard";

const MANAGEMENT = [
    {
        name: "Mrs Titilayo Olukanni",
        role: "Head of School / Principal, FVC",
        img: siteMedia.ourTeam.mgmtPrincipal,
    },
    {
        name: "Mr Oluwole Ikusanu",
        role: "Vice Principal, FVC",
        img: siteMedia.ourTeam.mgmtDeputy,
    },
    {
        name: "Mr Adegoke",
        role: "Vice Principal 2, FVC",
        img: siteMedia.ourTeam.mgmtMrAdegoke,
    },
    {
        name: "Mrs Patrick",
        role: "Administrator, FVPS",
        img: siteMedia.ourTeam.mgmtMrsPatrick,
    },
    {
        name: "Mrs Adedigba",
        role: "Asst. Administrator, Love Estate",
        img: siteMedia.ourTeam.mgmtMrsAdedigba,
    },
];

export default function SchoolManagement() {
    return (
        <section className="py-20 bg-surface-light dark:bg-surface-dark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col items-center text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-display font-bold text-text-light dark:text-text-dark mb-2">
                        School Management
                    </h2>
                    <div className="w-20 h-1 bg-secondary rounded-full" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
                    {MANAGEMENT.map((m) => (
                        <ProfileCard key={m.name} name={m.name} role={m.role} img={m.img} aspectRatio="portrait" />
                    ))}
                </div>
            </div>
        </section>
    );
}
