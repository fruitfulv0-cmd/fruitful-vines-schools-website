import type { Metadata } from "next";

export const metadata: Metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <>
      <div className="bg-navy dark:bg-gray-900 py-16 text-center">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">About Us</h1>
          <p className="text-gray-300 max-w-2xl mx-auto text-lg">
            Over 15 years of nurturing excellence in education.
          </p>
        </div>
      </div>

      <section className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
          <div>
            <h2 className="text-3xl font-display font-bold text-navy dark:text-white mb-4">
              Our Mission
            </h2>
            <div className="h-1 w-16 bg-secondary rounded-full mb-6" />
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
              Fruitful Vines Schools is committed to providing holistic, value-based education
              that develops the full potential of every child — spiritually, academically,
              and socially.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              From our humble beginnings, we have grown into a trusted institution serving
              families across Ibadan, Nigeria.
            </p>
          </div>
          <div className="bg-primary/5 dark:bg-primary/10 rounded-2xl p-8 text-center border border-primary/20">
            <div className="text-5xl font-display font-bold text-primary mb-2">15+</div>
            <div className="text-navy dark:text-white font-semibold">Years of Excellence</div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            { title: "Vision", body: "To be the foremost institution producing well-rounded leaders in Nigeria and beyond." },
            { title: "Core Values", body: "Integrity, Excellence, Discipline, Innovation, and Community." },
            { title: "Approach", body: "Child-centered learning with a blend of Nigerian culture and global best practices." },
          ].map((card) => (
            <div key={card.title} className="bg-white dark:bg-surface-dark rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="font-bold text-navy dark:text-white mb-3">{card.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{card.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
