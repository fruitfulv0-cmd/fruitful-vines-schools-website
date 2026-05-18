import { siteMedia } from "@/lib/media/assetLinks";
import Image from "next/image";

const CARDS = [
  {
    name: "Crèche",
    desc: "Safe early-child care with structured play, learning, and social development.",
    image: siteMedia.home.schoolCardsCrecheImage,
    tone: "from-brand-blue/90 to-brand-blue/55",
  },
  {
    name: "Nursery",
    desc: "Strong literacy and numeracy foundation delivered through joyful classroom routines.",
    image: siteMedia.home.schoolCardsNurseryImage,
    tone: "from-brand-green/90 to-brand-green/55",
  },
  {
    name: "Primary",
    desc: "Balanced academics, discipline, and confidence-building co-curricular activities.",
    image: siteMedia.home.schoolCardsPrimaryImage,
    tone: "from-brand-red/90 to-brand-red/55",
  },
  {
    name: "College",
    desc: "Rigorous college preparation with mentorship and modern learning resources.",
    image: siteMedia.home.schoolCardsCollegeImage,
    tone: "from-brand-yellow/95 to-brand-yellow/60",
  },
  {
    name: <span style={{ color: '#EE0000' }}>Crèche</span>,
    desc: "Safe early-child care with structured play, learning, and social development.",
    image: siteMedia.home.schoolCardsCrecheImage,
    tone: "from-brand-blue/90 to-brand-blue/55",
  },
  {
    name: <span style={{ color: '#80340D' }}>Nursery</span>,
    desc: "Strong literacy and numeracy foundation delivered through joyful classroom routines.",
    image: siteMedia.home.schoolCardsNurseryImage,
    tone: "from-brand-green/90 to-brand-green/55",
  },
  {
    name: <span style={{ color: '#3A7C22' }}>Primary</span>,
    desc: "Balanced academics, discipline, and confidence-building co-curricular activities.",
    image: siteMedia.home.schoolCardsPrimaryImage,
    tone: "from-brand-red/90 to-brand-red/55",
  },
  {
    name: <span style={{ color: '#77206D' }}>College</span>,
    desc: "Rigorous college preparation with mentorship and modern learning resources.",
    image: siteMedia.home.schoolCardsCollegeImage,
    tone: "from-brand-yellow/95 to-brand-yellow/60",
  },
];

export default function SchoolCards() {
  return (
    <section className="section-shell -mt-10 pb-16">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {CARDS.map((card, index) => (
          <article
            key={card.name}
            className="group relative overflow-hidden rounded-2xl bg-white shadow-lg transition hover:-translate-y-1.5 dark:border-white/10 dark:bg-slate-900"
            style={{ animationDelay: `${100 + index * 80}ms` }}
          >
            <div className="relative h-72">
              <Image src={card.image} alt={`${card.name} students at Fruitful Vines Schools Ibadan`} fill className="object-cover transition duration-500 group-hover:scale-105" />
              <div className={`absolute inset-0 bg-gradient-to-t ${card.tone} transition duration-500 group-hover:opacity-0 group-hover:translate-y-2`} />
              <h3 className="absolute bottom-4 left-4 font-display text-2xl font-bold text-white transition duration-500 group-hover:opacity-0 group-hover:translate-y-2">{card.name}</h3>
            </div>
            <p className="p-5 text-sm leading-relaxed text-muted-light dark:text-gray-300">{card.desc}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
