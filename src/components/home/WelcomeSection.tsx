import Image from "next/image";

export default function WelcomeSection() {
  return (
    <section className="pb-20 pt-8">
      <div className="section-shell grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-3xl bg-white p-7 shadow-lg md:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Welcome Message</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-navy md:text-4xl">A School Built On Purpose</h2>
          <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted-light">
            <p>
              Fruitful Vines Schools is a citadel of learning committed to raising children with
              strong academics, godly character, and a bold sense of responsibility.
            </p>
            <p>
              Every child receives focused support from experienced educators. We blend
              classroom rigor, digital learning tools, and mentorship to unlock full potential.
            </p>
            <p>
              Our campuses are structured to be safe, engaging, and growth-oriented, helping
              students flourish physically, socially, emotionally, and spiritually.
            </p>
          </div>
          <div className="mt-8 border-l-4 border-secondary bg-background-light p-4">
            <p className="font-display text-lg font-bold text-navy">Mrs. Titilayo Olukanni</p>
            <p className="text-sm text-muted-light">Head of Schools, Fruitful Vines Schools</p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
          <div className="relative h-52 overflow-hidden rounded-2xl shadow-lg">
            <Image src="/assets/images/programs/team.png" alt="School team" fill className="object-cover" />
          </div>
          <div className="relative h-52 overflow-hidden rounded-2xl shadow-lg">
            <Image src="/assets/images/programs/environmental-program.png" alt="Environmental program" fill className="object-cover" />
          </div>
        </div>
      </div>
    </section>
  );
}
