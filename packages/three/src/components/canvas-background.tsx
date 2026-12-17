"use client"

import { useThree } from "@react-three/fiber"
import { useEffect } from "react"

type CanvasBackgroundProps = {
  color: string
}

export function CanvasBackground({ color }: CanvasBackgroundProps) {
  const { gl } = useThree()

  useEffect(() => {
    gl.setClearColor(color)
  }, [color, gl])

  return null
}
