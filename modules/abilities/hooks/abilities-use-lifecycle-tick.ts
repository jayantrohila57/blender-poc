"use client"

import { abilitiesTickLifecycle } from "@modules/abilities/utils/ability-lifecycle-tick"
import { useEffect } from "react"

export function useAbilitiesLifecycleTick(enabled = true): void {
  useEffect(() => {
    if (!enabled) return
    let frame = 0
    const loop = () => {
      frame = requestAnimationFrame(loop)
      abilitiesTickLifecycle(Date.now())
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [enabled])
}
