import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next streams a page while it renders, which puts the metadata at the end
  // of the body. Crawlers expect it in <head>, so they wait for the full
  // render; browsers do not, and get the HTML in pieces as it is ready.
  // Blocking every user agent (the old value, /.*/) delayed the first paint of
  // every visitor until the whole page was built.
  htmlLimitedBots:
    /(googlebot|google-inspectiontool|googleother|bingbot|bingpreview|yandex|baiduspider|duckduckbot|applebot|petalbot|slurp|facebookexternalhit|twitterbot|linkedinbot|telegrambot|whatsapp|slackbot|discordbot|pinterest|embedly|redditbot|semrushbot|ahrefsbot|screaming ?frog)/i,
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
