import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next streams metadata into <body> for dynamic pages. Search engines and
  // auditing tools expect it in <head>, so ask Next to block on it for every
  // user agent instead of only the default bot list.
  htmlLimitedBots: /.*/,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/*",
      },
      // Uploads from the media library (Vercel Blob) go through the optimizer
      // too, so a cover image is resized instead of shipped at full size.
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        port: "",
        pathname: "/*",
      },
    ],
  },
};

export default nextConfig;
