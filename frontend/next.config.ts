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
      // Photos and patient files can be up to 10 MB (the API's limit); the default 1 MB would reject them.
      // The extra room covers the form's other fields and multipart overhead.
      bodySizeLimit: "11mb",
    },
    // proxy.ts runs before every request and buffers its body, 10 MB by default: a 10 MB file with
    // the form around it would arrive cut short.
    proxyClientMaxBodySize: "11mb",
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
