import type { NextConfig } from "next";

// Security headers are set at the Vercel edge via vercel.json (Next's headers()
// wasn't honored in the Next 16 + Turbopack production build).
const nextConfig: NextConfig = {};

export default nextConfig;
