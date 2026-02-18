import Image from "next/image";
import Link from "next/link";

export default function EnrolCTA() {
    return (
        <section className="py-20 bg-surface-light dark:bg-surface-dark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row gap-8 items-center justify-center">
                    {/* Circular image with badge */}
                    <div className="w-full md:w-1/3 flex justify-center">
                        <div className="w-64 h-64 rounded-full overflow-hidden border-8 border-background-light dark:border-background-dark shadow-2xl relative">
                            <Image
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuA6JxBvzBrBivOyM93NA5r_Vuv8GG2gq7dhaDvBmx4HWaCaeSfetjpXNLslmjYwGadJ0QZNm5YU1x9bNgRUZYmPCj-GIKsHhQ07quf_U_Zou8JWERMkxMPXEGxHuD50nfaC4HWyApN9p3cuiDaiCD2ABOPDS1BVZ-kd6unR5vz-tlBsSwq1xwLo_ZfSM1ajZ6xqbWSsYs3L8WS1KJsgsPVOI65WqnnUeWJQpcoOD0aMDS-d_ryqdsseLahtHpWGTWWhHSphGoz_uHX8"
                                alt="Students in uniform"
                                fill
                                className="object-cover"
                                unoptimized
                            />
                            <div className="absolute bottom-4 right-4 bg-brand-blue text-text-dark w-20 h-20 rounded-full flex items-center justify-center text-center text-xs font-bold rotate-12 shadow-lg border-2 border-surface-light">
                                ENROL
                                <br />
                                NOW
                            </div>
                        </div>
                    </div>

                    {/* CTA Box */}
                    <div className="w-full md:w-2/3 bg-brand-blue rounded-2xl p-8 md:p-12 text-text-dark shadow-xl relative overflow-hidden">
                        <div className="relative z-10">
                            <h2 className="text-3xl font-display font-bold mb-4">Enrol Today</h2>
                            <p className="mb-8 opacity-90 max-w-2xl text-text-dark/90">
                                Fruitful Vines School offer quality and affordable programs for beginners and
                                students. Our learning environment is hygienic, safe, and secure. We also have a
                                comfortable Student-Teacher Ratio.
                            </p>
                            <Link
                                href="/contact"
                                className="inline-block bg-brand-red hover:bg-brand-red/90 text-text-dark font-bold py-3 px-8 rounded transition-colors shadow-md"
                            >
                                CONTACT US
                            </Link>
                        </div>
                        {/* Decorative circle */}
                        <div className="absolute -top-12 -right-12 w-48 h-48 bg-surface-light opacity-10 rounded-full pointer-events-none" />
                    </div>
                </div>
            </div>
        </section>
    );
}
