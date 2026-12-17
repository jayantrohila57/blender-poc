"use client"

import { Canvas } from "@react-three/fiber"
import { CanvasBackground } from "@workspace/three/components/canvas-background"
import { GroundPlane } from "@workspace/three/components/ground-plane"
import { useSceneTheme } from "@workspace/three/lib/theme/use-scene-theme"

export function GameCanvas() {
  const theme = useSceneTheme()

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100dvh",
        margin: 0,
        overflow: "hidden",
        backgroundColor: "var(--background)",
      }}
    >
      <Canvas
        style={{ width: "100%", height: "100%", display: "block" }}
        onCreated={({ gl }) => {
          gl.setClearColor(theme.background)
        }}
      >
        <CanvasBackground color={theme.background} />
        <GroundPlane color={theme.muted} />
      </Canvas>
    </div>
  )
}
