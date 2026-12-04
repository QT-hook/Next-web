"use client"

import dynamic from "next/dynamic"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"

const Particles = dynamic(() => import("@/components/react-bits/particles"), {
  ssr: false,
})
const GhostFibers = dynamic(
  () => import("@/components/react-bits/ghost-fibers"),
  { ssr: false }
)
const motionQuery = "(prefers-reduced-motion: reduce)"
const colors = ["#ffffff", "#a1a1aa", "#71717a"]

function subscribeMotion(listener: () => void) {
  const media = window.matchMedia(motionQuery)
  media.addEventListener("change", listener)
  return () => media.removeEventListener("change", listener)
}

function BackgroundCanvas({ theme }: { theme: "light" | "dark" }) {
  const layer = useRef<HTMLDivElement>(null)
  const [lost, setLost] = useState(false)

  useEffect(() => {
    const target = layer.current
    const stop = () => setLost(true)
    target?.addEventListener("webglcontextlost", stop, true)
    return () => target?.removeEventListener("webglcontextlost", stop, true)
  }, [])

  if (lost) return null

  return (
    <div className="site-canvas" data-theme={theme} ref={layer}>
      {theme === "dark" ? (
        <Particles
          particleColors={colors}
          particleCount={300}
          particleSpread={12}
          speed={0.1}
          particleBaseSize={100}
          glow={0.4}
          twinkle={0.2}
          moveParticlesOnHover={false}
          hoverEffect="parallax"
          sizeRandomness={1}
          shape="circle"
          depthOfField={0}
          connections
          connectionDistance={110}
          particleHoverFactor={1}
          hoverRadius={140}
          drift="none"
          driftSpeed={1}
          alphaParticles={false}
          disableRotation={false}
          cameraDistance={20}
          variation={0}
          opacity={1}
          clickBurst={false}
          intro
          lightMode={false}
        />
      ) : (
        <GhostFibers
          glowColor="#000000"
          layers={3}
          twist={1.2}
          threads={72}
          fiberStyle="dots"
          depthOfField={0.85}
          hoverEffect="focus"
          intro
          mouseInteraction={false}
          lineColor="#000000"
          secondaryColor="#000000"
          gradient="depth"
          waves={1}
          volume={0.7}
          spread={1}
          scale={1}
          rotation={18}
          perspective={0.65}
          density={1}
          thickness={1}
          tips={0}
          foldGlow={1}
          speed={0.1}
          flow={0.4}
          rollSpeed={0.15}
          focusDepth={0}
          particles={0.5}
          sparkle={0.5}
          glow={0.8}
          brightness={1}
          vignette={0.3}
          grain={0.06}
          mouseStrength={1}
          pulseOnClick={false}
          lightMode
        />
      )}
    </div>
  )
}

export function ThemeBackground() {
  const pathname = usePathname()
  const { resolvedTheme } = useTheme()
  const reduce = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(motionQuery).matches,
    () => true
  )
  const theme =
    resolvedTheme === "light" || resolvedTheme === "dark" ? resolvedTheme : null

  return (
    <div
      className="site-background"
      data-reading={/^\/blog\/[^/]+\/?$/.test(pathname) || undefined}
      aria-hidden="true"
    >
      {!reduce && theme && <BackgroundCanvas key={theme} theme={theme} />}
    </div>
  )
}
