import type { NextConfig } from "next";
import os from "os";
import path from "path";

const webpackCacheDir = path.join(
  os.tmpdir(),
  "document-printer-webpack-cache"
);

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  serverExternalPackages: ["@sparticuz/chromium-min", "puppeteer-core"],
  webpack: (config, { dev }) => {
    // Avoid cache rename failures when the project path contains spaces.
    if (dev) {
      config.cache = {
        type: "filesystem",
        cacheDirectory: webpackCacheDir,
      };
    }
    return config;
  },
};

export default nextConfig;
