import type { NextConfig } from "next";

const r2PublicUrl = process.env.NEXT_PUBLIC_R2_URL || process.env.R2_PUBLIC_URL || "https://site.media.fruitfulvineschools.org";
const r2RemotePattern = r2PublicUrl
  ? (() => {
      try {
        const url = new URL(r2PublicUrl);
        return {
          protocol: url.protocol.replace(":", "") as "http" | "https",
          hostname: url.hostname,
        };
      } catch {
        return null;
      }
    })()
  : null;

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.0.126"],
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    remotePatterns: [
      { hostname: "**.notion.so" },
      { hostname: "files.notion.so" },
      { hostname: "prod-files-secure.s3.us-west-2.amazonaws.com" },
      { hostname: "images.unsplash.com" },
      { hostname: "thegreengrowth.org" },
      { hostname: "media.fruitfulvineschools.org" },
      ...(r2RemotePattern ? [r2RemotePattern] : []),
    ],
  },
};

export default nextConfig;
