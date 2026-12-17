"use client"

import { useThree } from "@react-three/fiber"
import { useEffect } from "react"

type SceneCanvasBackgroundProps = {
  color: string
}

export function SceneCanvasBackground({ color }: SceneCanvasBackgroundProps) {
  const { gl } = useThree()

  useEffect(() => {
    if (color === "transparent") {
      return
    }

    gl.setClearColor(color)
  }, [color, gl])

  return null
}
