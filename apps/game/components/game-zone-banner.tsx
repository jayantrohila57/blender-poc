"use client"

import { useGameplayRuntime } from "@modules/gameplay"
import { usePlayerStore } from "@modules/player"
import { useWorldZones } from "@modules/world"
import { useEffect, useState } from "react"

/** Announce a genuine entry once. No pause, interaction or persistent popup. */
export function GameZoneBanner() {
  const complete = useGameplayRuntime((s) => s.allObjectivesComplete)
  const entry = useWorldZones((s) => s.entry)
  const playerReady = usePlayerStore((s) => s.motion.phase !== "respawning")
  const definitions = useWorldZones((s) => s.definitions)
  const [dismissed, setDismissed] = useState<number | null>(null)
  useEffect(() => {
    if (!entry || !playerReady) return
    const timer = window.setTimeout(() => setDismissed(entry.sequence), 3400)
    return () => window.clearTimeout(timer)
  }, [entry, playerReady])
  const zone = definitions.find((item) => item.id === entry?.id)
  if (
    complete ||
    !playerReady ||
    !zone ||
    !entry ||
    dismissed === entry.sequence
  )
    return null
  return (
    <section
      key={entry.sequence}
      data-zone-banner
      role="status"
      className="motion-safe:animate-in motion-safe:fade-in pointer-events-none absolute top-1/4 left-1/2 z-20 w-[min(26rem,calc(100%-2rem))] -translate-x-1/2 text-center text-white motion-safe:duration-500"
    >
      <div className="mx-auto w-fit max-w-full rounded-xl border border-white/15 bg-[#141b17]/85 px-6 py-4 shadow-lg backdrop-blur-sm">
        <p
          className="text-[10px] tracking-[0.25em] uppercase"
          style={{ color: zone.color }}
        >
          {entry.firstDiscovery ? "Area discovered" : "Entering area"}
        </p>
        <h2 className="mt-1 text-2xl font-medium tracking-tight">
          {zone.name}
        </h2>
        <p className="mt-1 text-xs text-white/70">{zone.description}</p>
      </div>
    </section>
  )
}
