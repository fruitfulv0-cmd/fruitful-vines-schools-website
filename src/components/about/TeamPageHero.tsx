import { siteMedia } from "@/lib/media/assetLinks";
import Image from "next/image";

export default function TeamPageHero() {
    return (
        <div className="relative bg-primary py-24 sm:py-32 overflow-hidden">
            <div className="absolute inset-0">
                <Image
                    src={siteMedia.ourTeam.heroBanner}
                    alt="School campus"
                    fill
                    className="object-cover opacity-10"
                    unoptimized
                />
                <div className="absolute inset-0 bg-primary/80 mix-blend-multiply" />
            </div>
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h1 className="text-4xl sm:text-6xl font-display font-bold tracking-tight text-white">
                    Meet Our Talented Team
                </h1>
                <p className="mt-6 text-lg leading-8 text-gray-100 max-w-3xl mx-auto">
                    The School is administered by a seasoned administrator and a competent educationist with
                    unrivaled administrative experience in Education.
                </p>
            </div>
        </div>
    );
}
