import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Payload saves uploads into ./media. Without this, the dev server sees the new
  // file, hot-reloads the page, and the admin form the user was filling in is wiped.
  webpack: (config, { dev }) => {
    if (dev) {
      const ignored = config.watchOptions?.ignored;
      config.watchOptions = {
        ...config.watchOptions,
        ignored: [
          ...(Array.isArray(ignored) ? ignored : ignored ? [ignored] : []),
          "**/media/**",
        ],
      };
    }
    return config;
  },
};

export default withPayload(withPayload(nextConfig));
