import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["lucide-react", "motion", "gsap"],
  },
  images: {
    unoptimized: true,
    formats: ['image/webp'],
    qualities: [75, 90],
    minimumCacheTTL: process.env.NODE_ENV === "development" ? 0 : 2592000, // 0 in dev, 30 days on production edge
    localPatterns: [
      { pathname: "/members/**" },
      { pathname: "/**", search: "" },
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.giphy.com',
      },
      {
        protocol: 'https',
        hostname: 'i.imgur.com',
      },
      {
        protocol: 'https',
        hostname: 'imagedelivery.net',
      },
      {
        protocol: 'https',
        hostname: 'resources.cosmo.fans',
      },
      {
        protocol: 'https',
        hostname: 'cdn.cosmo.fans',
      },
      {
        protocol: 'https',
        hostname: '*.cosmo.fans',
      },
      {
        protocol: 'https',
        hostname: 'apollo.cafe',
      },
      {
        protocol: 'https',
        hostname: 'raw.githubusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'static.wikia.nocookie.net',
      },
      {
        protocol: 'https',
        hostname: 'huggingface.co',
      },
    ],
  },
  async headers() {
    const mediaCache = [
      {
        key: "Cache-Control",
        value: "public, max-age=604800, stale-while-revalidate=2592000",
      },
    ];
    return [
      { source: "/home/:path*", headers: mediaCache },
      { source: "/members/:path*", headers: mediaCache },
      { source: "/album/:path*", headers: mediaCache },
      { source: "/sub-units/:path*", headers: mediaCache },
      { source: "/icons/:path*", headers: mediaCache },
    ];
  },
};

export default nextConfig;
