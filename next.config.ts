import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Room for a screenshot on the "Add from a post" page (the default is 1 MB)
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
};

export default nextConfig;
