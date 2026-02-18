import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { hostname: "**.notion.so" },
      { hostname: "**.amazonaws.com" },
      { hostname: "**.r2.cloudflarestorage.com" },
      { hostname: "images.unsplash.com" },
    ],
  },
  serverExternalPackages: ["pg", "bcryptjs"],
};

export default nextConfig;
