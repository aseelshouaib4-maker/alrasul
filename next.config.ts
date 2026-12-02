import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Stand-in photography (lib/testImages.ts) until RAH's own photos arrive.
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  async redirects() {
    return [{ source: "/", destination: "/en", permanent: false }];
  },
};

export default nextConfig;
