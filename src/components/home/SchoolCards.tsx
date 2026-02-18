import Image from "next/image";

const CARDS = [
    {
        name: "Crèche",
        desc: "Fruitful Vines Crèche is a fun, secure and friendly pre-school environment for children.",
        bg: "bg-brand-blue",
        textMuted: "text-blue-100",
        gradientFrom: "from-brand-blue/80",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCeyPwsW0APkQtuUNIoi3aa8M3KfjIHbCbzzNydvQMLNuxYqMdg-A7UtjcJMOp1YaRRls_dwxBF4ctEH6mHhWCLDxjQX23GL9siCI0-kvMI4OxmDbKWFex3wk4XlYnLDPiQpbN10SCKRjI-7GRr6Fny9yufV9tGjc_Wla7wxWZW7qFIqkbxxPb_bLA2O87MC-nKd8WAaIWf0I7ULngS7rBkEjlSENVZg25QLhpDbV261rAeNbCAs6SkRtNnOYk9mX204DU4DEPd6x1q",
        alt: "Creche activities",
    },
    {
        name: "Nursery",
        desc: "Our Nursery enables a smooth transition from home to school by employing play-way methods.",
        bg: "bg-brand-green",
        textMuted: "text-green-100",
        gradientFrom: "from-brand-green/80",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuApzR56tyQgw346MRxmSyinPV3KRXJGW1Cfz3vDdOhq7wJeX7DZ7FtfcNsUID7zYZ2kI3QYoPEf6lGexxowb1GiPJ8QbkBxHHbUNdoDTNnUBZ9KEwk0EKg_XkP2Dni3U1yP6_AOzYi-EPghSZJcIBEDT4B7IvyxXofjSTLqc21roGCoqKdjdqY1GO5aoWWnYKFIaeXXBZeHHnEylKIHSo6h23dXIPX8cXkoIIhGkPfRefVvV10kgHY5ShTlOd7nFMOu-kH7ZccOM7Cx",
        alt: "Nursery classroom",
    },
    {
        name: "Primary",
        desc: "Our Primary School offers a wide range of experiences, activities and opportunities to the pupils.",
        bg: "bg-brand-red",
        textMuted: "text-red-100",
        gradientFrom: "from-brand-red/80",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBRHq2EwAPCbrQhsGM3n3YcokkymxeCDJHP6Csrh55E3qyPtNWK3EBL2_mx6C2Zgo75Oczwwv8PVpAICsn-SFt32SY0LI1Lf8KMhgJS3NHR5YUQCCoNoAeHS-6WKBxy7sP-QQ2-dvH-B8YtbSDgpKaPj_bWEK5pQoGgBkBUYl3PHzhami4vNYJxPJA2B6x07USal5xvTG1WkYKQNYf7GSDVYu2PE0G7nnidDpmWP97b_e5RnZx0Wd2kUGsxn_C0XeBh8yywy21bRmL0",
        alt: "Primary students",
    },
    {
        name: "College",
        desc: "Fruitful Vines provides a balanced and comprehensive educational curriculum for students.",
        bg: "bg-brand-yellow",
        textMuted: "text-yellow-100",
        gradientFrom: "from-brand-yellow/80",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB4BqHvG-WcVJBCzaa9s2tJByYptJK_j9kEuO9g30h8i8qAmeMzN_tv06gxVd_ueFuHpJltquJTNvdJPsx9kc1exD11A-JVBLBhOsB9i7NF2my7RJAc3kJT7TAA3qCwhIUheh18V8Yt8mHDgxrEpak2yvI9c31VPbnaqMBxbpxk0soOiwhiKrqT-HQU2j4xd_5TbNEnjh-vRVzp341OHNpnysDzx6iRIvhY7i6pIEBS4CbtR4bdb6BG1jUA-qJ8xlze95UF7_vp-mrc",
        alt: "College students",
    },
];

export default function SchoolCards() {
    return (
        <section className="py-16 -mt-16 relative z-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {CARDS.map((card) => (
                    <div
                        key={card.name}
                        className={`${card.bg} rounded-2xl shadow-xl overflow-hidden group hover:-translate-y-2 transition duration-300 flex flex-col h-full`}
                    >
                        <div className="p-6 text-text-dark flex-1">
                            <h3 className="font-display font-bold text-2xl mb-3">{card.name}</h3>
                            <p className={`${card.textMuted} text-sm mb-4`}>{card.desc}</p>
                        </div>
                        <div className="h-40 overflow-hidden relative">
                            <Image
                                src={card.img}
                                alt={card.alt}
                                fill
                                className="object-cover group-hover:scale-110 transition duration-500"
                                unoptimized
                            />
                            <div className={`absolute inset-0 bg-gradient-to-t ${card.gradientFrom} to-transparent`} />
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
