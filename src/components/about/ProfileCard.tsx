import Image from "next/image";

interface ProfileCardProps {
    name: string;
    role: string;
    img: string;
    aspectRatio?: "square" | "portrait";
}

export default function ProfileCard({ name, role, img, aspectRatio = "portrait" }: ProfileCardProps) {
    return (
        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl overflow-hidden shadow-md border border-muted-light/10 dark:border-muted-dark/20 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
            <div
                className={`relative overflow-hidden bg-background-light dark:bg-background-dark ${aspectRatio === "square" ? "aspect-square" : "aspect-[4/5]"
                    }`}
            >
                <Image
                    src={img}
                    alt={name}
                    fill
                    className="object-cover"
                    unoptimized
                />
            </div>
            <div className="p-4 text-center">
                <h3 className="font-bold text-text-light dark:text-text-dark text-sm leading-tight">{name}</h3>
                <p className="text-[10px] text-primary dark:text-secondary font-bold uppercase tracking-wider mt-1.5">
                    {role}
                </p>
            </div>
        </div>
    );
}
