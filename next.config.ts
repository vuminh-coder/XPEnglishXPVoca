import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  compress: true,
  serverExternalPackages: ["jiti", "@neon/config", "@neon/env"],
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
      {
        protocol: "https",
        hostname: "ui-avatars.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
    ],
  },
  devIndicators: {
    position: "bottom-left",
  },
  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) {
      config.output = config.output || {};
      config.output.chunkLoadTimeout = 300000; // 300s timeout to prevent Webpack ChunkLoadError during dev compilation
    }
    return config;
  },
  async redirects() {
    return [
      {
        source: "/leaderboard",
        destination: "/community/leaderboard",
        permanent: true,
      },
      {
        source: "/study/practice",
        destination: "/vocabulary",
        permanent: true,
      },
      {
        source: "/dictation",
        destination: "/study/listening-speaking?mode=dictation",
        permanent: true,
      },
      {
        source: "/shadowing",
        destination: "/study/listening-speaking?mode=shadowing",
        permanent: true,
      },
      {
        source: "/study/listening",
        destination: "/study/listening-speaking",
        permanent: true,
      },
      {
        source: "/study/listening/:path*",
        destination: "/study/listening-speaking/:path*",
        permanent: true,
      },
      {
        source: "/study/dictation",
        destination: "/study/listening-speaking?mode=dictation",
        permanent: true,
      },
      {
        source: "/study/dictation/audio",
        destination: "/study/listening-speaking/audio?mode=dictation",
        permanent: true,
      },
      {
        source: "/study/dictation/video",
        destination: "/study/listening-speaking/video?mode=dictation",
        permanent: true,
      },
      {
        source: "/study/dictation/video/comprehension/:id",
        destination: "/study/listening-speaking/video/comprehension/:id",
        permanent: true,
      },
      {
        source: "/study/dictation/video/:id([^/]+)/comprehension",
        destination: "/study/listening-speaking/video/comprehension/:id",
        permanent: true,
      },
      {
        source: "/study/shadowing",
        destination: "/study/listening-speaking?mode=shadowing",
        permanent: true,
      },
      {
        source: "/study/shadowing/audio",
        destination: "/study/listening-speaking/audio?mode=shadowing",
        permanent: true,
      },
      {
        source: "/study/shadowing/video",
        destination: "/study/listening-speaking/video?mode=shadowing",
        permanent: true,
      },
      {
        source: "/study/plan",
        destination: "/analytics",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
