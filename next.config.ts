import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The brand guide photographs are the original embedded JPEGs and are
  // already small. Serve them as they are: re-encoding only adds artefacts.
  images: { unoptimized: true },
};

export default nextConfig;
