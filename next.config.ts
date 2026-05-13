import type { NextConfig } from "next";

const r2PublicUrl = process.env.R2_PUBLIC_URL;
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
  images: {
    remotePatterns: [
      { hostname: "**.notion.so" },
      { hostname: "files.notion.so" },
      { hostname: "prod-files-secure.s3.us-west-2.amazonaws.com" },
      { hostname: "images.unsplash.com" },
      { hostname: "thegreengrowth.org" },
      ...(r2RemotePattern ? [r2RemotePattern] : []),
    ],
  },
};

export default nextConfig;
