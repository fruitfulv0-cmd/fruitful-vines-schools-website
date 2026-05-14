import type { Metadata } from "next";

export const SITE_URL = "https://fruitfulvineschools.org";
export const SITE_R2_URL = "https://site.media.fruitfulvineschools.org";
export const SITE_NAME = "Fruitful Vines Schools";
export const LEGAL_NAME = "Fruitful Vines Comprehensive College";
export const SUPPORTING_LEGAL_LABEL = "Officially Fruitful Vines Comprehensive College";
export const SITE_APPLICATION_NAME = SITE_NAME;
export const SITE_TITLE = "Fruitful Vines Schools Ibadan | School in Akobo, Oyo State";
export const SITE_TITLE_TEMPLATE = "%s | Fruitful Vines Schools";
export const SITE_DESCRIPTION =
  "Fruitful Vines Schools, officially Fruitful Vines Comprehensive College, is a faith-driven school in Akobo, Ibadan focused on academic excellence, Christian values, character formation, and future-ready students.";
export const OG_FALLBACK_IMAGE = `${SITE_R2_URL}/site/home/MainHero.webp`;
export const SITE_LOCALE = "en_NG";
export const LOGO_PATH = `${SITE_R2_URL}/site/logos/Fruitful-Logo-2-300x240.webp`;

export const SCHOOL_ALTERNATE_NAMES = [
  "Fruitful Vines College",
  "Fruitful Vines School",
  "Fruitful Vines Comprehensive College Ibadan",
] as const;

export const SCHOOL_CONTACT = {
  email: "fvcollege@gmail.com",
  phoneDisplay: "+234 706 044 9278",
  phoneDial: "+2347060449278",
  addressLine: "Elewuro, Off Ojurini-Olorunda Road, Akobo, Ibadan, Oyo State, Nigeria",
  streetAddress: "Elewuro, Off Ojurini-Olorunda Road, Akobo",
  addressLocality: "Ibadan",
  addressRegion: "Oyo State",
  addressCountry: "NG",
} as const;

export const DEFAULT_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: true,
  follow: true,
};

export function absoluteUrl(path = "/"): string {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
};

export function buildPageMetadata({
  title,
  description,
  path,
  image = OG_FALLBACK_IMAGE,
  type = "website",
}: PageMetadataInput): Metadata {
  const url = path || "/";

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    robots: DEFAULT_ROBOTS,
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      type,
      images: [{ url: image }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function buildHomeSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "School",
        "@id": `${SITE_URL}/#school`,
        name: SITE_NAME,
        legalName: LEGAL_NAME,
        alternateName: [...SCHOOL_ALTERNATE_NAMES],
        url: SITE_URL,
        email: SCHOOL_CONTACT.email,
        telephone: SCHOOL_CONTACT.phoneDial,
        logo: LOGO_PATH,
        address: {
          "@type": "PostalAddress",
          streetAddress: SCHOOL_CONTACT.streetAddress,
          addressLocality: SCHOOL_CONTACT.addressLocality,
          addressRegion: SCHOOL_CONTACT.addressRegion,
          addressCountry: SCHOOL_CONTACT.addressCountry,
        },
        description: SITE_DESCRIPTION,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        publisher: {
          "@id": `${SITE_URL}/#school`,
        },
      },
    ],
  };
}
