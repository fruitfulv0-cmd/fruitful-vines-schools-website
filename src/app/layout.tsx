import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Fruitful Vines Schools",
    template: "%s | Fruitful Vines Schools",
  },
  description:
    "Fruitful Vines Schools – Excellence in education from Crèche to College, Ibadan, Nigeria.",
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
