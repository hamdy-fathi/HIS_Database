import type { NextConfig } from "next";

// `npm run mock` gets its own build folder and tsconfig, so it can run beside the normal app and
// neither can ever serve the other's pages.
const isMockMode = process.env.HIS_MOCK === "1";

const nextConfig: NextConfig = {
  distDir: isMockMode ? ".next-mock" : ".next",
  typescript: { tsconfigPath: isMockMode ? "tsconfig.mock.json" : "tsconfig.json" },
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    authInterrupts: true, // forbidden() → app/(main)/forbidden.tsx
    serverActions: {
      // Photos and patient files can be up to 5 MB (the API's limit); the default 1 MB would reject them.
      // The extra room covers the form's other fields and multipart overhead.
      bodySizeLimit: "6mb",
    },
  },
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
