import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Payload saves uploads into ./media. Without this, the dev server sees the new
  // file, hot-reloads the page, and the admin form the user was filling in is wiped.
  webpack: (config, { dev }) => {
    if (dev) {
      // Webpack accepts either one RegExp or an array of non-empty glob strings,
      // and Next may already have set either, so handle both shapes.
      const current = config.watchOptions?.ignored;
      let ignored: RegExp | string[];

      if (current instanceof RegExp) {
        ignored = new RegExp(`${current.source}|[\\\\/]media[\\\\/]`);
      } else {
        const globs = (Array.isArray(current) ? current : current ? [current] : []).filter(
          (item): item is string => typeof item === "string" && item.length > 0
        );
        ignored = [...globs, "**/media/**"];
      }

      config.watchOptions = { ...config.watchOptions, ignored };
    }
    return config;
  },
};

export default withPayload(withPayload(nextConfig));
