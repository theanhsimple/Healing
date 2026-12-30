import type { NextConfig } from "next";

/**
 * STATIC_EXPORT=1 produces a fully static site in out/ for GitHub Pages
 * (see scripts/build-static.mjs). Everything else — Vercel, `next start`,
 * `next dev` — uses the normal server build.
 */
const staticExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Vercel builds the site from its own content in src/data, the same content the
 * GitHub Pages build ships, until the Supabase content source is connected.
 * Without this, a Vercel build has no CONTENT_SOURCE and src/lib/content throws.
 * A CONTENT_SOURCE set in the Vercel project settings still wins. The value is
 * baked into the build so the server and the proxy see it at request time too.
 */
const vercelContentSource =
  process.env.VERCEL && !process.env.CONTENT_SOURCE ? "mock" : undefined;

const nextConfig: NextConfig = {
  ...(vercelContentSource ? { env: { CONTENT_SOURCE: vercelContentSource } } : {}),
  // Partial Prerendering cannot run in export mode; a static export is fully
  // prerendered anyway, so it is only enabled for the server build.
  cacheComponents: !staticExport,
  partialPrefetching: !staticExport,
  images: staticExport
    ? { unoptimized: true }
    : { formats: ["image/avif", "image/webp"], qualities: [75, 85] },
  ...(staticExport ? { output: "export" as const, trailingSlash: true, basePath } : {}),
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
