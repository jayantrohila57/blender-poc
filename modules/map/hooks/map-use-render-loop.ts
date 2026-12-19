"use client"

import type { MapDiagnostics, MapRenderRequest } from "@modules/map/map.types"
import { useMapManager } from "@modules/map/stores/map-manager-context"
import { type RefObject, useEffect, useRef, useState } from "react"

type MapRenderLoopOptions = Readonly<{
  canvasRef: RefObject<HTMLCanvasElement | null>
  buildRequest: () => Omit<MapRenderRequest, "canvas"> | null
}>

export function useMapRenderLoop(
  options: MapRenderLoopOptions
): MapDiagnostics | null {
  const manager = useMapManager()
  const [diagnostics, setDiagnostics] = useState<MapDiagnostics | null>(null)
  const buildRequestRef = useRef(options.buildRequest)
  buildRequestRef.current = options.buildRequest
  const configuration = manager.getConfiguration()

  useEffect(() => {
    let frame = 0
    let lastPaint = 0

    function paint(now: number) {
      frame = requestAnimationFrame(paint)
      if (now - lastPaint < configuration.updateIntervalMs) return
      lastPaint = now
      const canvas = options.canvasRef.current
      if (!canvas) return
      const partial = buildRequestRef.current()
      if (!partial) return
      const nextDiagnostics = manager.render({
        canvas,
        ...partial,
      })
      setDiagnostics(nextDiagnostics)
    }

    frame = requestAnimationFrame(paint)
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [configuration.updateIntervalMs, manager, options.canvasRef])

  return diagnostics
}
