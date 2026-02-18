import Image from "next/image";

export default function OurTeamSection() {
    return (
        <section className="py-20 bg-surface-light dark:bg-surface-dark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-display font-bold text-text-light dark:text-text-dark mb-2">
                        Our Team
                    </h2>
                    <div className="w-12 h-1 bg-brand-blue mx-auto mt-4 rounded-full" />
                </div>

                <div className="flex flex-col lg:flex-row gap-12 items-center">
                    <div className="lg:w-1/2">
                        <h3 className="text-2xl font-bold text-text-light dark:text-text-dark mb-4">
                            Meet our Talented Team
                        </h3>
                        <p className="text-muted-light dark:text-muted-dark mb-4 leading-relaxed">
                            Our team comprises experienced educators, administrators, and support staff dedicated to
                            nurturing the potential of every student. With a combined experience of over 50 years
                            in education, our team brings expertise, passion, and commitment to every aspect of
                            school life.
                        </p>
                        <p className="text-muted-light dark:text-muted-dark leading-relaxed">
                            We believe in continuous learning and professional development to ensure we stay
                            updated with the latest in educational practices and methodologies.
                        </p>
                    </div>
                    <div className="lg:w-1/2 relative h-[400px] w-full">
                        <Image
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAhZl4NJFoyVflP17YxfZLL7sK-KpOPYtGVDtuOLiJC6Phs1h-E9p38E7IA2KtYOrHencuVk308gwwNHaoQVjgdwdpi4PnjE-UuGVSXFBd2j-y3Eh8bK4wSQvKJy3dje1OSLVZjDxFM_X-sLSvv6eHFRL5705zmcfE4-WG_DV_dBy8Zct5cvu_mF4ybTl_Zxpy13uY5mT23U98EFQALJdyKg9ZZDGqoMUPXb_TBVPi9rKZxfw7z05dcIP185lGPnf53ClV1UGXtssf7"
                            alt="School Staff Group Photo"
                            fill
                            className="rounded-2xl shadow-xl object-cover"
                            unoptimized
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
