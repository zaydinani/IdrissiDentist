import path from "node:path";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { securityHeaders } from "./src/lib/security/headers";

const isDev = process.env.NODE_ENV === "development";

const withNextIntl = createNextIntlPlugin("./src/lib/i18n/request.ts");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Shared schemas and rules ship as TypeScript source (packages/shared).
  transpilePackages: ["@template-dental/shared"],
  reactStrictMode: true,
  // Images are pre-sized WebP files served by the Media component (see scripts/optimize-images.mjs).
  images: { unoptimized: true },
  sassOptions: {
    loadPaths: [path.join(process.cwd(), "src/styles")],
  },
  experimental: {
    // Hash-based script integrity keeps a strict CSP without forcing dynamic rendering.
    sri: { algorithm: "sha256" },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders({ isDev }) }];
  },
};

export default withNextIntl(nextConfig);
