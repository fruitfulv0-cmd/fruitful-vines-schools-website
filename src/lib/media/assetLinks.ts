/**
 * Single source of truth for all site image URLs, organized by page.
 * Images are served from R2 (media.fruitfulvineschools.org) when NEXT_PUBLIC_R2_URL is set,
 * falling back to local /assets/site/ (public folder) for local dev without R2.
 */

const R2_BASE = process.env.NEXT_PUBLIC_R2_URL ?? "";

function r2(sitePath: string): string {
  return R2_BASE ? `${R2_BASE}/site/${sitePath}` : `/assets/site/${sitePath}`;
}

export type GalleryCategory = "School" | "Sports" | "Activities";
export const GALLERY_IMAGE_COUNT = 27;

const galleryCategoryFolders: Record<GalleryCategory, string> = {
  School: "school",
  Sports: "sport",
  Activities: "activities",
};

// Gallery image classifications based on subfolder organization
// activities: 1-6, school: 7-20, sport: 21-27
export const galleryClassifications: Record<number, GalleryCategory> = {
  1: "Activities",
  2: "Activities",
  3: "Activities",
  4: "Activities",
  5: "Activities",
  6: "Activities",
  7: "School",
  8: "School",
  9: "School",
  10: "School",
  11: "School",
  12: "School",
  13: "School",
  14: "School",
  15: "School",
  16: "School",
  17: "School",
  18: "School",
  19: "School",
  20: "School",
  21: "Sports",
  22: "Sports",
  23: "Sports",
  24: "Sports",
  25: "Sports",
  26: "Sports",
  27: "Sports",
};

// Map global indices to local file names within each category folder
// This accounts for files being numbered locally within each folder
const galleryCategoryIndex: Record<number, string> = {
  // Activities (1-6) → g-01.webp to g-06.webp
  1: "01",
  2: "02",
  3: "03",
  4: "04",
  5: "05",
  6: "06",
  // School (7-20) → g-01.webp to g-14.webp
  7: "01",
  8: "02",
  9: "03",
  10: "04",
  11: "05",
  12: "06",
  13: "07",
  14: "08",
  15: "09",
  16: "10",
  17: "11",
  18: "12",
  19: "13",
  20: "14",
  // Sport (21-27) → g-01.webp, g-02.webp, g-13.webp, g-14.webp, g-15.webp, g-16.webp, g-23.webp
  21: "01",
  22: "02",
  23: "13",
  24: "14",
  25: "15",
  26: "16",
  27: "23",
};

/** Returns the URL for gallery image n (1-based). */
export function galleryImage(n: number): string {
  if (n < 1 || n > GALLERY_IMAGE_COUNT) {
    throw new RangeError(`Gallery image ${n} is out of range 1-${GALLERY_IMAGE_COUNT}`);
  }

  const category = getGalleryCategory(n);
  const localIndex = galleryCategoryIndex[n];
  return r2(`gallery/${galleryCategoryFolders[category]}/g-${localIndex}.webp`);
}

/** Returns the category for gallery image n (1-based). */
export function getGalleryCategory(n: number): GalleryCategory {
  return galleryClassifications[n] || "Activities";
}

export const siteMedia = {
  // SiteHeader
  header: {
    logo: r2("logos/Fruitful-Logo-2-300x240.webp"),
  },

  // SiteFooter
  footer: {
    logo: r2("logos/Fruitful-Logo-2-300x240.webp"),
    favicon: r2("logos/favicon.webp"),
    fav: r2("logos/fav.webp"),
    logoAlt: r2("logos/Fruitful-Logo-1-300x240.webp"),
  },

  // Home page  /
  home: {
    heroSectionBg: r2("home/MainHero.webp"),
    builtOnPurpose1: r2("home/SchoolBuiltonPurpose1.webp"),
    builtOnPurpose2: r2("home/SchoolBuiltOnPurpose2.webp"),
    ourSchoolsTabCrecheImage: r2("home/ChooseRightStageCreche.webp"),
    ourSchoolsTabNurseryImage: r2("home/ChooseRightStageNursery.webp"),
    ourSchoolsTabPrimaryImage: r2("home/ChooseRightStagePrimary.webp"),
    ourSchoolsTabCollegeImage: r2("home/ChooseRightStageCollege.webp"),
    schoolCardsCrecheImage: r2("home/HeroCreche.webp"),
    schoolCardsNurseryImage: r2("home/HeroNursery.webp"),
    schoolCardsPrimaryImage: r2("home/HeroPrimary.webp"),
    schoolCardsCollegeImage: r2("home/HeroCollege.webp"),
    ourTeamSectionImage: r2("home/Team.webp"),
    enrollCtaSectionBg: r2("home/EnrolYourChild.webp"),
  },

  // About page  /about
  about: {
    gallerySpotlight: galleryImage(23),
    growingMindsImage: r2("about/GrowingMinds.webp"),
  },

  // Our Team page  /about/our-team
  ourTeam: {
    heroBanner: r2("team/team-hero.webp"),
    professionalsGroup: r2("team/team-professionals.webp"),
    proprietorsPhoto: r2("about/proprietors.webp"),
    // School management
    mgmtPrincipal: r2("team/mrs-titilayo-olukanni.webp"),
    mgmtDeputy: r2("team/mr-oluwole-ikusanu.webp"),
    mgmtMrAdegoke: r2("team/mr-adegoke.webp"),
    mgmtMrsPatrick: r2("team/mrs-rebecca-patrick.webp"),
    mgmtMrsAdedigba: r2("team/mrs-adedigba.webp"),
    // Governing board
    boardPrincipal: r2("team/mrs-titilayo-olukanni.webp"),
    boardProfOlatunjiAdeoti: r2("team/prof-olatunji-adeoti.webp"),
    boardProfAdetolaAdeoti: r2("team/prof-adetola-adeoti.webp"),
    boardProfIsiahAdemola: r2("team/prof-isiah-ademola.webp"),
    boardDrMikeOkeniyi: r2("team/dr-mike-okeniyi.webp"),
  },

  // Schools page  /schools
  schools: {
    schoolsPageCrecheCard: r2("programs/creche.webp"),
    schoolsPageNurseryCard: r2("programs/nursery.webp"),
    schoolsPagePrimaryCard: r2("programs/primary.webp"),
    schoolsPageCollegeCard: r2("programs/college.webp"),
  },

  // Academics page  /academics
  academics: {
    academicsPageNurseryCard: r2("programs/nursery.webp"),
    academicsPagePrimaryCard: r2("programs/primary.webp"),
    academicsPageCollegeCard: r2("programs/college.webp"),
  },

  // Admissions page  /admissions
  admissions: {
    entranceExam: r2("shared/entrance-exam.webp"),
    beceResult: r2("shared/bece-result.webp"),
    enrollForm: r2("shared/enroll-a.webp"),
  },

  // Portal page  /portal
  portal: {
    comingSoonBg: r2("portal/portal-coming-soon.webp"),
  },
};
