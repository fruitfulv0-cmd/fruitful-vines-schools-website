import Image from "next/image";
import Link from "next/link";
import { siteMedia } from "@/lib/media/assetLinks";

export default function PortalWorkInProgressPage() {
  return (
    <main className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center p-6">
      <div className="w-full max-w-2xl text-center">
        <Image
          src={siteMedia.portal.comingSoonBg}
          alt="Portal Coming Soon"
          width={800}
          height={600}
          className="w-full h-auto rounded-2xl shadow-xl"
          priority
        />
        <div className="mt-8">
          <p className="text-lg text-gray-700 dark:text-gray-300 mb-4">
            The portal is coming soon. In the meantime, explore our website to learn more about our schools.
          </p>
          <Link
            href="/"
            className="inline-block px-8 py-3 bg-primary hover:bg-primary/90 text-white font-semibold rounded-lg transition-colors duration-200"
          >
            Return to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
