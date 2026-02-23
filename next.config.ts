import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { hostname: "**.notion.so" },
      { hostname: "images.unsplash.com" },
      { hostname: "thegreengrowth.org" },
    ],
  },
};

export default nextConfig;
