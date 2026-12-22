"use client"

import {
  gameplayAttributesApplyDamage,
  gameplayAttributesConsumeEnergy,
  gameplayAttributesConsumeMana,
  useGameplayPickups,
  useGameplayPlayerAttributes,
} from "@modules/gameplay"
import { useEffect, useState } from "react"

export function GamePickupFeedback() {
  const latest = useGameplayPickups((s) => s.latest)
  const [dismissed, setDismissed] = useState<number | null>(null)
  useEffect(() => {
    if (!latest) return
    const timer = window.setTimeout(() => setDismissed(latest.sequence), 2200)
    return () => window.clearTimeout(timer)
  }, [latest])
  if (!latest || dismissed === latest.sequence) return null
  return (
    <output
      data-pickup-notice
      className="motion-safe:animate-in motion-safe:fade-in pointer-events-none absolute bottom-24 left-1/2 z-20 -translate-x-1/2 rounded-lg border border-white/15 bg-[#151b17]/90 px-4 py-3 text-center text-xs text-white shadow-lg"
    >
      <strong
        className="text-base tabular-nums"
        style={{ color: latest.item.color }}
      >
        {latest.amount <= 0.01
          ? latest.item.pool === "xp"
            ? "Already claimed"
            : `${latest.item.pool.toUpperCase()} full`
          : `+${Math.round(latest.amount * 10) / 10} ${latest.item.pool.toUpperCase()}`}
      </strong>
      <span className="mt-0.5 block">
        {latest.item.label}
        {latest.amount <= 0.01 ? " used up" : ""}
      </span>
      {latest.levelIncreased && (
        <span className="mt-2 block border-t border-white/15 pt-2 font-semibold text-[#e6d4a8]">
          Level {latest.levelIncreased} reached
        </span>
      )}
    </output>
  )
}

/** Ground test diagnostics only. No artificial damage or resource cheats in production UI. */
export function GamePickupTestControls() {
  const placements = useGameplayPickups((s) => s.placements)
  const collected = useGameplayPickups((s) => s.collectedIds)
  if (!placements.length) return null
  return (
    <section className="border-y py-2 text-xs">
      <p className="mb-2 font-medium">
        Resource pickup test · {collected.length}/{placements.length}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            const hp = useGameplayPlayerAttributes.getState().hp
            if (hp.current > 2)
              gameplayAttributesApplyDamage(
                Math.min(Math.floor(hp.max / 2), Math.floor(hp.current) - 1),
                "pickup-test"
              )
          }}
          className="rounded border px-2 py-1"
        >
          Drain HP
        </button>
        <button
          type="button"
          onClick={() =>
            gameplayAttributesConsumeEnergy(
              Math.min(50, useGameplayPlayerAttributes.getState().ep.current),
              "pickup-test"
            )
          }
          className="rounded border px-2 py-1"
        >
          Drain EP
        </button>
        <button
          type="button"
          onClick={() =>
            gameplayAttributesConsumeMana(
              Math.min(25, useGameplayPlayerAttributes.getState().mp.current),
              "pickup-test"
            )
          }
          className="rounded border px-2 py-1"
        >
          Drain MP
        </button>
      </div>
      <ul className="mt-2 space-y-1">
        {placements.map((p) => (
          <li key={p.id} data-test-pickup={p.id}>
            {p.item.label} · {p.tile.tileX}, {p.tile.tileZ} ·{" "}
            {collected.includes(p.id) ? "Collected" : "Available"}
          </li>
        ))}
      </ul>
    </section>
  )
}
