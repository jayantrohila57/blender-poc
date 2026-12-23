"use client"

import {
  GAMEPLAY_XP_LEVEL_THRESHOLDS,
  useGameplayPlayerAttributes,
} from "@modules/gameplay"
import { useShallow } from "zustand/react/shallow"

const RESOURCE_SEGMENTS = Array.from({ length: 10 }, (_, n) => ({
  id: `cell-${n + 1}`,
  start: n / 10,
}))

function Resource({
  label,
  current,
  max,
  color,
}: Readonly<{ label: string; current: number; max: number; color: string }>) {
  const value = Math.max(0, Math.min(max, current))
  const ratio = max > 0 ? value / max : 0
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between gap-2 text-[11px] text-[var(--cube-muted)]">
        <span className="font-semibold tracking-wide" style={{ color }}>
          {label}
        </span>
        <span className="tabular-nums">
          {Math.round(value * 10) / 10}/{max}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={Math.max(1, max)}
        aria-valuenow={value}
        className="grid grid-cols-10 gap-0.5 sm:gap-1"
      >
        {RESOURCE_SEGMENTS.map((segment) => {
          const fill = Math.max(
            0,
            Math.min(1, (ratio - segment.start) * RESOURCE_SEGMENTS.length)
          )
          return (
            <span
              key={segment.id}
              aria-hidden="true"
              className="relative aspect-square overflow-hidden rounded-[2px] border border-white/12 bg-white/5"
            >
              <span
                className="absolute inset-x-0 bottom-0 transition-[height] duration-150 motion-reduce:transition-none"
                style={{
                  height: `${fill * 100}%`,
                  backgroundColor: color,
                  boxShadow:
                    "inset 1px 1px 0 #ffffff35, inset -2px -2px 0 #00000030",
                }}
              />
            </span>
          )
        })}
      </div>
    </div>
  )
}

export function GamePlayHud({
  label,
  embedded = false,
}: Readonly<{ label: string; embedded?: boolean }>) {
  const { hp, ep, mp, level, xpTotal, statusEffects } =
    useGameplayPlayerAttributes(
      useShallow((s) => ({
        hp: s.hp,
        ep: s.ep,
        mp: s.mp,
        level: s.level,
        xpTotal: s.xpTotal,
        statusEffects: s.statusEffects,
      }))
    )
  const xpStart = GAMEPLAY_XP_LEVEL_THRESHOLDS[level - 1] ?? 0
  const xpNext = GAMEPLAY_XP_LEVEL_THRESHOLDS[level] ?? xpStart
  return (
    <section
      aria-label="Player resources"
      className={`cube-overlay pointer-events-none flex flex-col gap-3 p-3 ${embedded ? "w-full" : "absolute top-4 left-4 z-20 w-[min(10rem,45%)] sm:top-6 sm:left-6 sm:w-52"}`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2 text-xs font-medium">
        <h1 className="truncate">{label}</h1>
        <span className="shrink-0 text-[var(--cube-muted)]">Lv {level}</span>
      </div>
      <Resource label="HP" {...hp} color="var(--cube-hp)" />
      <Resource label="EP" {...ep} color="var(--cube-ep)" />
      <Resource label="MP" {...mp} color="var(--cube-mp)" />
      {xpNext > xpStart && (
        <Resource
          label="XP"
          current={xpTotal - xpStart}
          max={xpNext - xpStart}
          color="#b3a4e8"
        />
      )}
      {xpNext === xpStart && (
        <p className="text-xs text-[#b3a4e8]">Maximum level</p>
      )}
      {statusEffects.length > 0 && (
        <ul className="flex flex-wrap gap-1 text-[10px] text-[#c4d2b8]">
          {statusEffects.map((effect) => (
            <li key={effect.instanceId}>{effect.label}</li>
          ))}
        </ul>
      )}
    </section>
  )
}
