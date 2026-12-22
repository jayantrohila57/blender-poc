"use client"

import { useGameplayPlayerAttributes } from "@modules/gameplay"
import { useShallow } from "zustand/react/shallow"

function Resource({
  label,
  current,
  max,
  color,
}: Readonly<{ label: string; current: number; max: number; color: string }>) {
  const value = Math.max(0, Math.min(max, current))
  const ratio = max > 0 ? value / max : 0
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between gap-5 text-[11px] text-[#c7cec2]">
        <span>{label}</span>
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
        className="h-1.5 overflow-hidden rounded-full bg-white/10"
      >
        <div
          className="h-full rounded-full transition-[width] duration-150"
          style={{ width: `${ratio * 100}%`, backgroundColor: color }}
        />
      </div>
    </div>
  )
}

export function GamePlayHud({ label }: Readonly<{ label: string }>) {
  const { hp, ep, mp, level, statusEffects } = useGameplayPlayerAttributes(
    useShallow((s) => ({
      hp: s.hp,
      ep: s.ep,
      mp: s.mp,
      level: s.level,
      statusEffects: s.statusEffects,
    }))
  )
  return (
    <section
      aria-label="Player resources"
      className="pointer-events-none absolute top-4 left-4 z-20 flex w-[min(10rem,45%)] flex-col gap-2 rounded-md border border-white/10 bg-[#111913]/85 p-3 text-[#f1f3eb] shadow-lg backdrop-blur-sm sm:top-6 sm:left-6 sm:w-48"
    >
      <div className="flex items-center justify-between gap-2 text-xs font-medium">
        <h1 className="truncate">{label}</h1>
        <span className="shrink-0 text-[#b4c1ae]">Lv {level}</span>
      </div>
      <Resource label="HP" {...hp} color="#b47870" />
      <Resource label="EP" {...ep} color="#c4a56b" />
      <Resource label="MP" {...mp} color="#7f9ba3" />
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
