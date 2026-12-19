"use client"

import { GameplayResourceBar } from "@modules/gameplay/components/gameplay-resource-bar"
import { GAMEPLAY_ELEMENT_DEFINITIONS } from "@modules/gameplay/gameplay-element-registry"
import { useGameplayPlayerAttributes } from "@modules/gameplay/stores/gameplay-player-attributes-store"
import { gameplayXpBoundsForLevel } from "@modules/gameplay/utils/gameplay-player-attributes-resolve"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@workspace/ui/components/collapsible"
import { cn } from "@workspace/ui/lib/utils"
import { ChevronDownIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { useShallow } from "zustand/react/shallow"

type GameplayPlayerHudProps = Readonly<{
  className?: string
}>

function useHudSlice() {
  return useGameplayPlayerAttributes(
    useShallow((state) => ({
      hp: state.hp,
      ep: state.ep,
      mp: state.mp,
      level: state.level,
      xpTotal: state.xpTotal,
      soulPoints: state.soulPoints,
      statusEffects: state.statusEffects,
      elements: state.elements,
      regen: state.regen,
      modifiers: state.modifiers,
      lifecycle: state.lifecycle,
    }))
  )
}

export function GameplayPlayerHud({ className }: GameplayPlayerHudProps) {
  const [detailsOpen, setDetailsOpen] = useState(false)
  const slice = useHudSlice()
  const xpProgress = useMemo(() => {
    const { start, next } = gameplayXpBoundsForLevel(slice.level)
    if (next === null || next <= start) return 1
    return Math.min(1, (slice.xpTotal - start) / (next - start))
  }, [slice.level, slice.xpTotal])

  return (
    <div
      className={cn(
        "pointer-events-none absolute top-[max(0.5rem,env(safe-area-inset-top))] left-[max(0.5rem,env(safe-area-inset-left))] z-20 w-[min(12.5rem,calc(100%-9rem))]",
        className
      )}
    >
      <Collapsible open={detailsOpen} onOpenChange={setDetailsOpen}>
        <div className="bg-background/80 pointer-events-auto flex flex-col gap-2 rounded-md p-2 shadow-sm backdrop-blur-sm">
          <GameplayHudHeader slice={slice} />
          <GameplayResourceBar
            label="HP"
            current={slice.hp.current}
            max={slice.hp.max}
            fillClassName="bg-emerald-500"
          />
          <GameplayResourceBar
            label="EP"
            current={slice.ep.current}
            max={slice.ep.max}
            fillClassName="bg-amber-500"
          />
          <GameplayResourceBar
            label="MP"
            current={slice.mp.current}
            max={slice.mp.max}
            fillClassName="bg-sky-500"
          />
          <div className="flex flex-col gap-0.5">
            <div className="text-muted-foreground flex justify-between text-[10px]">
              <span>XP</span>
              <span className="tabular-nums">{slice.xpTotal}</span>
            </div>
            <div className="bg-muted/60 h-1 overflow-hidden rounded-full">
              <div
                className="h-full rounded-full bg-violet-500 transition-[width] duration-150"
                style={{ width: `${xpProgress * 100}%` }}
              />
            </div>
          </div>
          {slice.statusEffects.length ? (
            <ul className="flex flex-wrap gap-1">
              {slice.statusEffects.map((effect) => (
                <li
                  key={effect.instanceId}
                  className={cn(
                    "rounded px-1 py-0.5 text-[9px] font-medium",
                    effect.polarity === "negative"
                      ? "bg-destructive/15 text-destructive"
                      : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  )}
                >
                  {effect.label}
                  {effect.stacks > 1 ? ` ×${effect.stacks}` : ""}
                </li>
              ))}
            </ul>
          ) : null}
          <CollapsibleTrigger className="text-muted-foreground hover:text-foreground flex items-center justify-center gap-0.5 text-[10px]">
            Details
            <ChevronDownIcon
              className={cn(
                "size-3 transition-transform",
                detailsOpen ? "rotate-180" : ""
              )}
            />
          </CollapsibleTrigger>
          <CollapsibleContent className="border-border/60 flex flex-col gap-2 border-t pt-2 text-[10px]">
            <p className="text-muted-foreground font-medium">Elements</p>
            <ul className="grid grid-cols-3 gap-x-2 gap-y-1">
              {GAMEPLAY_ELEMENT_DEFINITIONS.map((element) => {
                const progress = slice.elements[element.id]
                return (
                  <li key={element.id} className="flex min-w-0 flex-col">
                    <span
                      className="truncate font-medium"
                      style={{ color: element.accentColor }}
                    >
                      {element.displayName}
                    </span>
                    <span className="text-foreground tabular-nums">
                      {progress.points} · M{progress.mastery}
                    </span>
                  </li>
                )
              })}
            </ul>
            <p className="text-muted-foreground font-medium">Regeneration</p>
            <p className="tabular-nums">
              HP {slice.regen.hpPerSecond}/s · EP {slice.regen.epPerSecond}/s ·
              MP {slice.regen.mpPerSecond}/s
            </p>
            {slice.modifiers.length ? (
              <>
                <p className="text-muted-foreground font-medium">Modifiers</p>
                <ul className="space-y-0.5">
                  {slice.modifiers.map((mod) => (
                    <li key={mod.id}>{mod.label}</li>
                  ))}
                </ul>
              </>
            ) : null}
          </CollapsibleContent>
        </div>
      </Collapsible>
    </div>
  )
}

type HudHeaderProps = Readonly<{
  slice: ReturnType<typeof useHudSlice>
}>

function GameplayHudHeader({ slice }: HudHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      <p className="text-xs font-semibold tabular-nums">
        Lv {slice.level}
        {slice.lifecycle === "dead" ? (
          <span className="text-destructive ml-1.5 text-[10px] font-medium">
            Down
          </span>
        ) : null}
      </p>
      <p className="text-muted-foreground text-[10px] tabular-nums">
        Soul {slice.soulPoints}
      </p>
    </div>
  )
}
