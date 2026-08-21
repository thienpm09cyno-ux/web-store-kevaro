import type { NextConfig } from "next";

function getMedusaImageOrigin() {
  const backendUrl =
    process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL?.trim();

  if (!backendUrl) {
    return null;
  }

  try {
    return new URL(backendUrl);
  } catch {
    return null;
  }
}

const medusaImageOrigin = getMedusaImageOrigin();
const isLocalMedusa =
  medusaImageOrigin?.hostname === "localhost" ||
  medusaImageOrigin?.hostname === "127.0.0.1";

const nextConfig: NextConfig = {
  images: medusaImageOrigin
    ? {
        remotePatterns: [new URL("/**", medusaImageOrigin)],
        dangerouslyAllowLocalIP: isLocalMedusa,
      }
    : undefined,
};

export default nextConfig;
