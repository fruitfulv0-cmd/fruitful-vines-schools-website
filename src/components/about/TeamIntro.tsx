import Image from "next/image";

const HIGHLIGHTS = [
    "Certified Subject Matter Experts",
    "Ongoing Professional Development",
    "Dedicated Student Welfare Support",
];

export default function TeamIntro() {
    return (
        <section className="py-24 bg-background-light dark:bg-background-dark border-t border-muted-light/10 dark:border-muted-dark/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="lg:flex items-center gap-16">
                    {/* Left: text */}
                    <div className="lg:w-1/2 mb-12 lg:mb-0">
                        <h2 className="text-4xl font-display font-bold text-text-light dark:text-text-dark mb-6">
                            Meet our Talented Team
                        </h2>
                        <p className="text-xl text-muted-light dark:text-muted-dark leading-relaxed mb-4">
                            The School is administered by a seasoned administrator and a competent educationist
                            with unrivaled administrative experience in Education.
                        </p>
                        <p className="text-lg font-medium text-primary dark:text-secondary mb-8">
                            We have qualified professionals offering one-on-one quality services since 2014.
                        </p>
                        <ul className="space-y-4">
                            {HIGHLIGHTS.map((h) => (
                                <li key={h} className="flex items-center gap-4">
                                    <span className="material-icons-outlined text-secondary font-bold">verified</span>
                                    <span className="text-text-light dark:text-text-dark">{h}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Right: photo with quote overlay */}
                    <div className="lg:w-1/2">
                        <div className="relative rounded-3xl overflow-hidden shadow-2xl group h-[420px]">
                            <Image
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCuUwpBGFv4cT_af_qcfZBuAv0pYnaPDw5djAVfLL17sfRYRHi6blwqDXvU2gDKlBLWMKn09S5W7w83R1SndnSlnYBAMsC8IIWInoRnk8h2WHRguKN4bfegF3UuOX7FuuQpJXeka8PQjmT7IAki5TZT9XiX3KWumv4h2BbpMZSy2WhvYYbjRG3YmF6PX6V3WPQ4uY0KEZaN9Y4PgU95CTh68WjXtHUtoBEKQlJ0O5xLx4OXUNDdd67_J48Clamk4xQLF8_DHDJD3rSV"
                                alt="Qualified Professionals"
                                fill
                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                                unoptimized
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent flex items-end p-8">
                                <p className="text-text-dark font-medium italic text-lg">
                                    &ldquo;Excellence is not an act, but a habit. We are committed to nurturing every
                                    child&apos;s potential.&rdquo;
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
