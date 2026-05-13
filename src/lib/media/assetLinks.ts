/**
 * Single source of truth for all site image URLs.
 *
 * When R2_PUBLIC_URL is set, every constant resolves to an R2 CDN URL.
 * When not set, constants with a `localFallback` resolve to /assets/... paths
 * (served from public/ in dev). Remote-sourced team photos have no local fallback
 * and require R2_PUBLIC_URL to be set.
 *
 * After running `bun run migrate:r2:process -- --upload`, images on R2 will be
 * .webp. The EXT constant below switches the extension for local assets.
 */

const BASE = (process.env.R2_PUBLIC_URL ?? "").replace(/\/+$/, "");

// Switch to "webp" after running migrate:r2:process --upload for local assets
const EXT = "png";

function r2(key: string, localFallback?: string): string {
  if (BASE) return `${BASE}/${key}`;
  return localFallback ?? "";
}

export const siteMedia = {
  logos: {
    primary: r2(`site/logos/Fruitful-Logo-2-300x240.${EXT}`, "/assets/logos/Fruitful-Logo-2-300x240.png"),
    secondary: r2(`site/logos/Fruitful-Logo-1-300x240.${EXT}`, "/assets/logos/Fruitful-Logo-1-300x240.png"),
    favicon: r2(`site/logos/favicon.${EXT}`, "/assets/logos/favicon.png"),
    fav: r2(`site/logos/fav.${EXT}`, "/assets/logos/fav.png"),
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
    nursery: r2(`site/programs/nursery.${EXT}`, "/assets/images/programs/nursery.png"),
    primary: r2(`site/programs/primary.${EXT}`, "/assets/images/programs/primary.png"),
    college: r2(`site/programs/college.${EXT}`, "/assets/images/programs/college.png"),
    creche: r2(`site/programs/creche.${EXT}`, "/assets/images/programs/creche.png"),
    team: r2(`site/programs/team.${EXT}`, "/assets/images/programs/team.png"),
    environmentalProgram: r2(
      `site/programs/environmental-program.${EXT}`,
      "/assets/images/programs/environmental-program.png"
    ),
  },

  shared: {
    entranceExam: r2(`site/shared/entrance-exam.${EXT}`, "/assets/images/announcements/entrance-exam.png"),
    beceResult: r2(`site/shared/bece-result.${EXT}`, "/assets/images/announcements/bece-result.png"),
    enrollA: r2(`site/shared/enroll-a.${EXT}`, "/assets/images/announcements/EnrollA.png"),
  },

  /** Returns the URL for gallery image number n (1-based). */
  gallery: (n: number): string => {
    const name = `g-${String(n).padStart(2, "0")}.${EXT}`;
    return r2(`site/gallery/${name}`, `/assets/images/gallery/g-${String(n).padStart(2, "0")}.png`);
  },
};

/** Build an arbitrary R2-hosted URL from a storage key. */
export function mediaUrl(key: string): string {
  return r2(key);
}
