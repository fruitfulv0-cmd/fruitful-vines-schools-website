import Link from "next/link";
import Image from "next/image";

export default function HeroSection() {
  return (
    <header className="relative overflow-hidden pb-20 pt-16 text-white md:pb-28 md:pt-24">
      <div className="absolute inset-0 -z-20 bg-gradient-to-br from-navy via-[#1b365f] to-primary" />
      <div className="absolute inset-0 -z-10 opacity-25">
        <Image
          src="/assets/images/gallery/g-48.png"
          alt="Fruitful Vines students"
          fill
          className="object-cover"
          priority
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#071226]/85 via-[#071226]/45 to-transparent" />

      <div className="section-shell grid items-end gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="animate-float-up">
          <p className="mb-4 inline-flex rounded-full border border-white/35 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/90">
            Raising positive change agents
          </p>
          <h1 className="font-display text-4xl font-extrabold leading-tight md:text-6xl">
            A Future-Ready School For
            <span className="block text-secondary">Crèche To College</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base text-white/85 md:text-lg">
            Fruitful Vines Schools combines academic excellence, Christian values,
            and modern facilities to help every child grow intellectually, socially, and spiritually.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/admissions" className="brand-btn-primary bg-secondary text-navy hover:bg-white">
              Start Admission
            </Link>
            <Link href="/portal/login" className="brand-btn-ghost">
              Portal Login
            </Link>
          </div>
        </div>

        <div className="glass-card animate-float-up p-5 [animation-delay:180ms]">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-light">2026 Admission Window</p>
          <h2 className="mt-3 font-display text-2xl font-bold text-navy">Secure a Place Early</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-light">
            Applications are open for all levels. Book a campus visit and speak directly
            with our admissions team.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl bg-background-light p-4">
              <p className="font-display text-2xl font-bold text-primary">4</p>
              <p className="text-xs font-medium text-muted-light">Campuses</p>
            </div>
            <div className="rounded-xl bg-background-light p-4">
              <p className="font-display text-2xl font-bold text-primary">15+</p>
              <p className="text-xs font-medium text-muted-light">Years</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
