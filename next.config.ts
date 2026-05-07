import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow mobile devices on local network to connect during dev
  allowedDevOrigins: ["192.168.0.5", "192.168.0.*", "192.168.*"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "firebasestorage.googleapis.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;
