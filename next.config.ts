import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      { hostname: "**.notion.so" },
      { hostname: "**.amazonaws.com" },
      { hostname: "**.r2.cloudflarestorage.com" },
      { hostname: "images.unsplash.com" },
    ],
  },
  serverExternalPackages: ["pg", "bcryptjs", "@prisma/client"],
};

export default nextConfig;
