const BENEFITS = [
    {
        icon: "favorite_border",
        title: "Safe Environment",
        desc: "Our top priority is to provide your child with a safe and secure environment.",
    },
    {
        icon: "people_outline",
        title: "Qualified Teachers",
        desc: "Our staff teachers are qualified, passionate and caring.",
    },
    {
        icon: "menu_book",
        title: "Sound Education",
        desc: "We offer a broad and balanced education with caring and happy environment.",
    },
    {
        icon: "flash_on",
        title: "Equipment & Facilities",
        desc: "We have top-notch equipment and facilities conducive for learning.",
    },
    {
        icon: "church",
        title: "Godly Heritage",
        desc: "Every child entrusted to our care is committed to instilling godly values.",
    },
];

export default function BenefitsSection() {
    return (
        <section className="py-20 bg-primary text-text-dark relative overflow-hidden">
            {/* Decorative blobs */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-surface-light opacity-5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary opacity-5 rounded-full blur-3xl -ml-24 -mb-24 pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
                        At Fruitful Vines School
                    </h2>
                    <p className="text-purple-200 uppercase tracking-widest text-sm font-semibold">
                        Benefits For You
                    </p>
                    <div className="w-16 h-1 bg-secondary mx-auto mt-4 rounded-full" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 text-center">
                    {BENEFITS.map((b) => (
                        <div key={b.title} className="group">
                            <div className="w-16 h-16 mx-auto bg-surface-light/10 group-hover:bg-surface-light/20 rounded-full flex items-center justify-center mb-4 transition duration-300">
                                <span className="material-icons-outlined text-3xl text-text-dark">{b.icon}</span>
                            </div>
                            <h3 className="font-bold text-lg mb-2">{b.title}</h3>
                            <p className="text-sm text-text-dark/80 leading-relaxed opacity-80">{b.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
