import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // A JSON backup is uploaded through a server action; the default limit is 1 MB.
    serverActions: { bodySizeLimit: "20mb" },
  },
};

export default nextConfig;
