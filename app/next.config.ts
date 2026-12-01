import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@qorechain/pqc", "@qorechain/qoresign", "@qorechain/sdk"],
};

export default nextConfig;
