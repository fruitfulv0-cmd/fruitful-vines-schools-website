import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Fruitful Vines Schools",
    template: "%s | Fruitful Vines Schools",
  },
  description:
    "Fruitful Vines Schools – Excellence in education from Crèche to College, Ibadan, Nigeria.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark font-sans antialiased transition-colors duration-300">
        {children}
      </body>
    </html>
  );
}
