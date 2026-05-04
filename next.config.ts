import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@libsql/client", "@prisma/adapter-libsql"],
  // Pin Turbopack root when multiple lockfiles exist above this folder (e.g. parent package-lock.json).
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
