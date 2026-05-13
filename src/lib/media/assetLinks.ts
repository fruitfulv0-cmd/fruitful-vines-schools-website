/**
 * Single source of truth for all site image URLs, organized by page.
 * Images are served from /assets/site/ (public folder).
 * When ready to switch to R2, replace each string literal with an r2() call.
 */

export type GalleryCategory = "School" | "Sports" | "Activities";

// Gallery image classifications
export const galleryClassifications: Record<number, GalleryCategory> = {
  1: "Activities",
  2: "School",
  3: "School",
  4: "School",
  5: "School",
  6: "School",
  7: "Activities",
  8: "School",
  9: "Sports",
  10: "School",
  11: "School",
  12: "School",
  13: "School",
  14: "Activities",
  15: "Activities",
  16: "Activities",
  17: "Activities",
  18: "Sports",
  19: "Activities",
  20: "Activities",
  21: "Activities",
  22: "Activities",
  23: "School",
  24: "Activities",
  25: "Activities",
  26: "Activities",
  27: "Activities",
  28: "Sports",
  29: "Activities",
  30: "School",
  31: "School",
  32: "Sports",
  33: "Sports",
  34: "Activities",
  35: "School",
  36: "School",
  37: "School",
  38: "Activities",
  39: "Activities",
  40: "Activities",
  41: "Activities",
  42: "Activities",
  43: "Activities",
  44: "Activities",
  45: "School",
  46: "Activities",
  47: "Activities",
  48: "Activities",
  49: "Activities",
  50: "Sports",
  // Student photos (51-70)
  51: "School",
  52: "School",
  53: "School",
  54: "School",
  55: "School",
  56: "School",
  57: "School",
  58: "School",
  59: "School",
  60: "School",
  61: "School",
  62: "School",
  63: "School",
  64: "School",
  65: "School",
  66: "School",
  67: "School",
  68: "School",
  69: "School",
  70: "School",
};

/** Returns the URL for gallery image n (1-based). */
export function galleryImage(n: number): string {
  return `/assets/site/gallery/g-${String(n).padStart(2, "0")}.webp`;
}

/** Returns the category for gallery image n (1-based). */
export function getGalleryCategory(n: number): GalleryCategory {
  return galleryClassifications[n] || "Activities";
}

export const siteMedia = {
  // SiteHeader
  header: {
    logo: "/assets/site/logos/Fruitful-Logo-2-300x240.webp",
  },

  // SiteFooter
  footer: {
    logo: "/assets/site/logos/Fruitful-Logo-2-300x240.webp",
    favicon: "/assets/site/logos/favicon.webp",
    fav: "/assets/site/logos/fav.webp",
    logoAlt: "/assets/site/logos/Fruitful-Logo-1-300x240.webp",
  },

  // Home page  /
  home: {
    heroSectionBg: "/assets/site/home/MainHero.webp",
    builtOnPurpose1: "/assets/site/home/SchoolBuiltonPurpose1.webp",
    builtOnPurpose2: "/assets/site/home/SchoolBuiltOnPurpose2.webp",
    ourSchoolsTabCrecheImage: "/assets/site/home/ChooseRightStageCreche.webp",
    ourSchoolsTabNurseryImage: "/assets/site/home/ChooseRightStageNursery.webp",
    ourSchoolsTabPrimaryImage: "/assets/site/home/ChooseRightStagePrimary.webp",
    ourSchoolsTabCollegeImage: "/assets/site/home/ChooseRightStageCollege.webp",
    schoolCardsCrecheImage: "/assets/site/home/HeroCreche.webp",
    schoolCardsNurseryImage: "/assets/site/home/HeroNursery.webp",
    schoolCardsPrimaryImage: "/assets/site/home/HeroPrimary.webp",
    schoolCardsCollegeImage: "/assets/site/home/HeroCollege.webp",
    ourTeamSectionImage: "/assets/site/home/Team.webp",
    enrollCtaSectionBg: "/assets/site/home/EnrolYourChild.webp",
  },

  // About page  /about
  about: {
    gallerySpotlight: galleryImage(45),
    growingMindsImage: "/assets/site/about/GrowingMinds.webp",
  },

  // Our Team page  /about/our-team
  ourTeam: {
    heroBanner: "/assets/site/team/team-hero.webp",
    professionalsGroup: "/assets/site/team/team-professionals.webp",
    proprietorsPhoto: "/assets/site/about/proprietors.webp",
    // School management
    mgmtPrincipal: "/assets/site/team/mrs-titilayo-olukanni.webp",
    mgmtDeputy: "/assets/site/team/mr-oluwole-ikusanu.webp",
    mgmtMrAdegoke: "/assets/site/team/mr-adegoke.webp",
    mgmtMrsPatrick: "/assets/site/team/mrs-patrick.webp",
    mgmtMrsAdedigba: "/assets/site/team/mrs-adedigba.webp",
    // Governing board
    boardPrincipal: "/assets/site/team/mrs-titilayo-olukanni.webp",
    boardProfOlatunjiAdeoti: "/assets/site/team/prof-olatunji-adeoti.webp",
    boardProfAdetolaAdeoti: "/assets/site/team/prof-adetola-adeoti.webp",
    boardProfIsiahAdemola: "/assets/site/team/prof-isiah-ademola.webp",
    boardDrMikeOkeniyi: "/assets/site/team/dr-mike-okeniyi.webp",
  },

  // Schools page  /schools
  schools: {
    schoolsPageCrecheCard: "/assets/site/programs/creche.webp",
    schoolsPageNurseryCard: "/assets/site/programs/nursery.webp",
    schoolsPagePrimaryCard: "/assets/site/programs/primary.webp",
    schoolsPageCollegeCard: "/assets/site/programs/college.webp",
  },

  // Academics page  /academics
  academics: {
    academicsPageNurseryCard: "/assets/site/programs/nursery.webp",
    academicsPagePrimaryCard: "/assets/site/programs/primary.webp",
    academicsPageCollegeCard: "/assets/site/programs/college.webp",
  },

  // Admissions page  /admissions
  admissions: {
    entranceExam: "/assets/site/shared/entrance-exam.webp",
    beceResult: "/assets/site/shared/bece-result.webp",
    enrollForm: "/assets/site/shared/enroll-a.webp",
  },

  // Portal page  /portal
  portal: {
    comingSoonBg: "/assets/site/portal/portal-coming-soon.webp",
  },
};
