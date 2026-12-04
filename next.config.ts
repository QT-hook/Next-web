import { existsSync } from "node:fs"
import type { NextConfig } from "next"

const signalType = "./components/react-bits/signal-type.tsx"

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/blog*": ["./content/blog/**/*"],
    "/api/blog-search": ["./content/blog/**/*"],
    "/about": ["./data/github-contributions.json"],
  },
  turbopack: {
    resolveAlias: {
      "site-signal-type": existsSync(signalType)
        ? signalType
        : "./components/layout/signal-type-fallback.tsx",
    },
  },
}

export default nextConfig
