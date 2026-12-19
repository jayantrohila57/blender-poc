import { CUBE_NEXT_TRANSPILE_PACKAGES } from "@workspace/next-config/transpile-packages"
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: [...CUBE_NEXT_TRANSPILE_PACKAGES],
  redirects() {
    return [
      {
        source: "/favicon.ico",
        destination: "/icon",
        permanent: false,
      },
      {
        source: "/lab",
        destination: "/playground",
        permanent: false,
      },
    ]
  },
}

export default nextConfig
