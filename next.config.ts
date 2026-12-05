import type { NextConfig } from "next";

// Sent with every page and file on the site.
const securityHeaders = [
  // Other websites may not show our pages inside a frame (stops "clickjacking").
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" }, // the same rule for older browsers
  // The browser must trust the stated file type and not guess.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other websites are never told which of our pages a visitor came from.
  { key: "Referrer-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The pictures and sounds never change under the same name: let browsers keep them for a week
      // instead of asking the server about every one on every visit.
      {
        source: "/:path*.(webp|jpg|jpeg|png|svg|avif|woff2|mp3|ogg)",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
  /* config options here */
  cacheComponents: true,
  images: {
    // Serve the hero photo and clouds as AVIF, falling back to WebP.
    formats: ["image/avif", "image/webp"],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
