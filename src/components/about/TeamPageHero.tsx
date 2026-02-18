import Image from "next/image";

export default function TeamPageHero() {
    return (
        <div className="relative bg-primary py-24 sm:py-32 overflow-hidden">
            <div className="absolute inset-0">
                <Image
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCVpIWq2dbJwWZLjowAEh5qgWyckIEQT-jOB0GPN18FGfIg87Vd_QCucwZtXxEDQ7L8n1-7kjzC5J8gULnRWl2vL4Zrcfca6F4hzRirufocavR3QA5ICPJdgAMrHs-XIXDVofpRTuHAptLVtMjvib1nK9CqnSDFFcxSAiCFRNEnc0qjchesIi7YDH8RZBvLrHI9gnnc47hZ8z1X8RXNiKmrqokL-Lx6cXg4Y4Xud5CbJ2U65ffRO6hG-_dcuuuPuMIRYKV9ds11pGVv"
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
