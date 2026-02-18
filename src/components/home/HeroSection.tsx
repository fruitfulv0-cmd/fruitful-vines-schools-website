import Link from "next/link";
import Image from "next/image";

export default function HeroSection() {
    return (
        <header className="relative h-[600px] flex items-center justify-center text-white overflow-hidden">
            {/* Background image + overlay */}
            <div className="absolute inset-0 z-0">
                <Image
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBDcoSlcApAbSSsXCqueqKXm-olUD4hoVkSnbpfCAfzxGkqk_TaycRDmb5KRAWdvcDlTVrvNRi3LW1_y1Sq8o5GtVPmvxtLRaVnF0kWlcad4-CWwI1v1aSmx8AqlXRB80L7qKwnY16O5gwELf_hgIk2lOA2MjeKnWMLHfVCNih11G31sBKDXXop5dgNjPrZg2qJ-UGS2CW8GBVg6fs2ZlautXPHztvw5HrwHsWfo9n8GQgVoioXIJTlU9vRIZKU76WAP7yEev3w4yu6"
                    alt="School Building"
                    fill
                    className="object-cover"
                    priority
                    unoptimized
                />
                <div className="absolute inset-0" style={{ background: "linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.4))" }} />
            </div>

            {/* Content */}
            <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
                <h1
                    className="font-display font-bold text-4xl md:text-6xl mb-6 leading-tight"
                    style={{ textShadow: "2px 2px 4px rgba(0,0,0,0.5)" }}
                >
                    Welcome to <br />
                    <span className="text-secondary">Fruitful Vines School</span>
                </h1>
                <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto font-light text-text-dark/90">
                    A citadel of learning that provides world-class and all-round education with emphasis on
                    academic and moral excellence. Raising great positive change agents.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link
                        href="/admissions"
                        className="bg-primary hover:bg-purple-700 text-white px-8 py-3.5 rounded-full font-bold text-lg transition shadow-lg flex items-center justify-center gap-2"
                    >
                        <span>Apply Now</span>
                        <span className="material-icons-outlined text-sm">arrow_forward</span>
                    </Link>
                    <Link
                        href="/portal/login"
                        className="bg-transparent border-2 border-white hover:bg-white hover:text-primary text-white px-8 py-3.5 rounded-full font-bold text-lg transition shadow-lg backdrop-blur-sm"
                    >
                        Portal Login
                    </Link>
                </div>
            </div>

            {/* Bottom fade */}
            <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-background-light dark:from-background-dark to-transparent z-10" />
        </header>
    );
}
