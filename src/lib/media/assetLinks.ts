const BASE = (process.env.R2_PUBLIC_URL ?? "").replace(/\/+$/, "");

function r2(key: string, localFallback?: string): string {
  if (BASE) return `${BASE}/${key}`;
  return localFallback ?? `/${key}`;
}

export const siteMedia = {
  logos: {
    primary: r2("site/logos/Fruitful-Logo-2-300x240.png", "/assets/logos/Fruitful-Logo-2-300x240.png"),
    secondary: r2("site/logos/Fruitful-Logo-1-300x240.png", "/assets/logos/Fruitful-Logo-1-300x240.png"),
    favicon: r2("site/logos/favicon.png", "/assets/logos/favicon.png"),
    fav: r2("site/logos/fav.png", "/assets/logos/fav.png"),
  },

  about: {
    proprietors: r2("site/about/proprietors.webp"),
  },

  team: {
    hero: r2("site/team/team-hero.webp"),
    professionals: r2("site/team/team-professionals.webp"),
    mrsTitilayoOlukanni: r2("site/team/mrs-titilayo-olukanni.webp"),
    mrOluwoleIkusanu: r2("site/team/mr-oluwole-ikusanu.webp"),
    mrAdegoke: r2("site/team/mr-adegoke.webp"),
    mrsPatrick: r2("site/team/mrs-patrick.webp"),
    mrsAdedigba: r2("site/team/mrs-adedigba.webp"),
    profOlatunjiAdeoti: r2("site/team/prof-olatunji-adeoti.webp"),
    profAdetolaAdeoti: r2("site/team/prof-adetola-adeoti.webp"),
    profIsiahAdemola: r2("site/team/prof-isiah-ademola.webp"),
    drMikeOkeniyi: r2("site/team/dr-mike-okeniyi.webp"),
  },

  programs: {
    nursery: r2("site/programs/nursery.png", "/assets/images/programs/nursery.png"),
    primary: r2("site/programs/primary.png", "/assets/images/programs/primary.png"),
    college: r2("site/programs/college.png", "/assets/images/programs/college.png"),
    creche: r2("site/programs/creche.png", "/assets/images/programs/creche.png"),
    team: r2("site/programs/team.png", "/assets/images/programs/team.png"),
    environmentalProgram: r2(
      "site/programs/environmental-program.png",
      "/assets/images/programs/environmental-program.png"
    ),
  },

  shared: {
    entranceExam: r2("site/shared/entrance-exam.png", "/assets/images/announcements/entrance-exam.png"),
    beceResult: r2("site/shared/bece-result.png", "/assets/images/announcements/bece-result.png"),
    enrollA: r2("site/shared/enroll-a.png", "/assets/images/announcements/EnrollA.png"),
  },

  gallery: (n: number): string => {
    const name = `g-${String(n).padStart(2, "0")}.png`;
    return r2(`site/gallery/${name}`, `/assets/images/gallery/${name}`);
  },
};

export function mediaUrl(key: string): string {
  return r2(key);
}
