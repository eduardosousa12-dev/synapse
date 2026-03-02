import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "@prisma/client",
    "@prisma/client-runtime-utils",
    "@prisma/adapter-pg",
    "@prisma/driver-adapter-utils",
    "prisma",
  ],
  output: "standalone",
};

export default nextConfig;
