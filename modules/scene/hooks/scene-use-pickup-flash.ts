"use client"

import { useGameplayPickups } from "@modules/gameplay"
import { Color, type MeshLambertMaterial, useFrame } from "@workspace/three"
import { type RefObject, useEffect, useMemo, useRef } from "react"

const PULSE_SECONDS = 0.42
const PULSE_COUNT = 3
const FADE_FACTOR = 0.75
const DURATION_SECONDS = PULSE_SECONDS * PULSE_COUNT

/** Each collection plays three progressively softer tints on the actual player material. */
export function useScenePickupFlash(
  material: RefObject<MeshLambertMaterial | null>,
  color: string
) {
  const base = useMemo(() => new Color(color), [color])
  const tint = useMemo(() => new Color(), [])
  const pending = useRef<string[]>([])
  const elapsed = useRef(DURATION_SECONDS)
  const active = useRef(false)

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const reset = () => {
      pending.current = []
      elapsed.current = DURATION_SECONDS
      active.current = false
      material.current?.color.copy(base)
      if (material.current) material.current.emissiveIntensity = 0
    }
    const unsubscribe = useGameplayPickups.subscribe((state, previous) => {
      if (!state.latest) {
        reset()
      } else if (state.latest !== previous.latest && !preference.matches) {
        pending.current.push(state.latest.item.color)
      }
    })
    preference.addEventListener("change", reset)
    return () => {
      unsubscribe()
      preference.removeEventListener("change", reset)
      reset()
    }
  }, [base, material])

  useFrame((_, delta) => {
    const surface = material.current
    if (!surface) return
    if (!active.current) {
      const next = pending.current.shift()
      if (!next) return
      tint.set(next)
      elapsed.current = 0
      active.current = true
    }
    elapsed.current = Math.min(DURATION_SECONDS, elapsed.current + delta)
    const progress = elapsed.current / PULSE_SECONDS
    const pulse = Math.floor(progress)
    const phase = progress - pulse
    const strength =
      pulse < PULSE_COUNT
        ? FADE_FACTOR ** pulse * Math.sin(Math.PI * phase) ** 2
        : 0
    surface.color.copy(base).lerp(tint, strength)
    surface.emissive.copy(tint)
    surface.emissiveIntensity = 0.28 * strength
    if (elapsed.current >= DURATION_SECONDS) active.current = false
  })
}
