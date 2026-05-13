import Image from "next/image";
import { siteMedia } from "@/lib/media/assetLinks";

export default function PortalWorkInProgressPage() {
  return (
    <main className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <Image
          src={siteMedia.portal.comingSoonBg}
          alt="Portal Coming Soon"
          width={800}
          height={600}
          className="w-full h-auto rounded-2xl shadow-xl"
          priority
        />
      </div>
    </main>
  );
}
