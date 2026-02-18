import ContactForm from "@/components/marketing/ContactForm";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact Us" };

export default function ContactPage() {
  return (
    <>
      <div className="bg-navy dark:bg-gray-900 py-16 text-center">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">Contact Us</h1>
          <p className="text-gray-300 max-w-xl mx-auto">
            We&apos;d love to hear from you. Reach out any time.
          </p>
        </div>
      </div>
      <div className="container mx-auto px-4 py-16 max-w-2xl">
        <ContactForm />
      </div>
    </>
  );
}
