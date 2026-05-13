import { siteMedia } from "@/lib/media/assetLinks";
import ProfileCard from "./ProfileCard";

const BOARD_MEMBERS = [
    {
        name: "Prof Olatunji Adeoti",
        role: "Chairman",
        img: siteMedia.team.profOlatunjiAdeoti,
    },
    {
        name: "Prof (Mrs) Adetola Adeoti",
        role: "Member",
        img: siteMedia.team.profAdetolaAdeoti,
    },
    {
        name: "Prof Isiah Ademola",
        role: "Member",
        img: siteMedia.team.profIsiahAdemola,
    },
    {
        name: "Dr. Mike Okeniyi",
        role: "Member",
        img: siteMedia.team.drMikeOkeniyi,
    },
    {
        name: "Mrs. Titilayo Olukani",
        role: "Secretary",
        img: siteMedia.team.mrsTitilayoOlukanni,
    },
];

export default function GoverningBoard() {
    return (
        <section className="py-20 bg-surface-light dark:bg-surface-dark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col items-center text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-display font-bold text-text-light dark:text-text-dark mb-2">
                        Governing Board
                    </h2>
                    <div className="w-20 h-1 bg-secondary rounded-full" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
                    {BOARD_MEMBERS.map((m) => (
                        <ProfileCard key={m.name} name={m.name} role={m.role} img={m.img} aspectRatio="square" />
                    ))}
                </div>
            </div>
        </section>
    );
}
