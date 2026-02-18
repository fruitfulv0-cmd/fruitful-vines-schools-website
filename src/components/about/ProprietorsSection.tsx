import Image from "next/image";

export default function ProprietorsSection() {
    return (
        <section className="py-20 bg-background-light dark:bg-background-dark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col items-center text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-display font-bold text-text-light dark:text-text-dark mb-2">
                        Proprietors
                    </h2>
                    <div className="w-20 h-1 bg-secondary rounded-full" />
                </div>
                <div className="max-w-4xl mx-auto">
                    <div className="flex flex-col md:flex-row bg-surface-light dark:bg-surface-dark rounded-2xl overflow-hidden shadow-xl border border-muted-light/10 dark:border-muted-dark/20">
                        <div className="md:w-1/2 h-96 md:h-auto relative">
                            <Image
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCGcUY1M1lwX9xp1025vYkZkti1DstGWIbMXq1pO5KpcVOCNZACIIdV5NhRHRikCPMPYWbnQvYMw-NE0m6vYAlbP7dShGxNxTiK3nvH6veZgsqG08kFFSHyJFPAC0KsmVJb6tmxo85sTsCv8Of7qF6TVsog7nVyp-iFsSdwJTmtq2oZFVFAQBYmlCIpoC33czdwMnuoP08YLcLDLIAjrfkTcGdXoDirtK_GBqmSTu3ojwDCUAhYiyWPtsKEAlmNARFku0MPF-xXNams"
                                alt="Prof & Prof (Mrs) Adeoti"
                                fill
                                className="object-cover"
                                unoptimized
                            />
                        </div>
                        <div className="md:w-1/2 p-10 flex flex-col justify-center">
                            <h3 className="text-2xl md:text-3xl font-display font-bold text-text-light dark:text-text-dark leading-tight">
                                Prof &amp; Prof (Mrs) Olatunji &amp; Adetola Adeoti
                            </h3>
                            <div className="h-1 w-12 bg-secondary my-4" />
                            <p className="text-primary dark:text-secondary font-semibold text-lg mb-6 uppercase tracking-wider">
                                Proprietors
                            </p>
                            <p className="text-muted-light dark:text-muted-dark leading-relaxed italic border-l-4 border-secondary pl-4 py-2">
                                A partnership of academic excellence and visionary leadership, dedicated to raising
                                the next generation of global citizens through faith-based quality education.
                            </p>
                            <div className="mt-8 flex gap-4 items-center">
                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                                    <span className="material-icons-outlined text-lg">verified_user</span>
                                </div>
                                <p className="text-sm font-medium text-text-light dark:text-text-dark">
                                    Excellence in Education Leadership
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
