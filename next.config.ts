import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/": ["./JanSetu (2).html"],
    "/api/schemes": ["./public/data/schemes.json", "./public/data/schemes-meta.json"],
    "/api/schemes/[id]": ["./public/data/schemes.json"],
  },
};

export default nextConfig;
