import type { Metadata } from "next";
import "./globals.css";
import {
  DEFAULT_ROBOTS,
  OG_FALLBACK_IMAGE,
  SITE_APPLICATION_NAME,
  SITE_DESCRIPTION,
  SITE_LOCALE,
  SITE_NAME,
  SITE_TITLE,
  SITE_TITLE_TEMPLATE,
  SITE_URL,
} from "@/lib/seo/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: SITE_TITLE_TEMPLATE,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_APPLICATION_NAME,
  alternates: {
    canonical: "/",
  },
  robots: DEFAULT_ROBOTS,
  openGraph: {
    title: "Fruitful Vines Schools Ibadan",
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
    type: "website",
    images: [{ url: OG_FALLBACK_IMAGE }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fruitful Vines Schools Ibadan",
    description: SITE_DESCRIPTION,
    images: [OG_FALLBACK_IMAGE],
  },
  icons: {
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark';document.documentElement.classList.toggle('dark',d);}catch(e){document.documentElement.classList.remove('dark');}})();`,
          }}
        />
      </head>
      <body className="bg-background-light text-text-light font-sans antialiased transition-colors duration-300 dark:bg-background-dark dark:text-text-dark">
        {children}
      </body>
    </html>
  );
}
