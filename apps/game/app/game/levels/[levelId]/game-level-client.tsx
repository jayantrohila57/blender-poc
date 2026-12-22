"use client"

import {
  GAME_CONTENT_REGISTRY,
  GAME_LEVEL_REGISTRY,
  gameLevelById,
} from "@assets/registry"
import {
  abilityRequestActivate,
  useAbilitiesLifecycleTick,
  useAbilitiesRuntime,
} from "@modules/abilities"
import { gamePrototypeMountLevel } from "@modules/game-prototype"
import { usePlayerStore, usePlayerTuning } from "@modules/player"
import { Button } from "@workspace/ui/components/button"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { GAME_ROUTES } from "@/lib/game-routes"

const ShellSceneInset = dynamic(
  () => import("@modules/shell").then((module) => module.ShellSceneInset),
  { ssr: false }
)

export function GameLevelClient({ levelId }: Readonly<{ levelId: string }>) {
  const level = gameLevelById(levelId)
  const session = useRef<ReturnType<typeof gamePrototypeMountLevel> | null>(
    null
  )
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState("Loading level…")
  const tile = usePlayerStore((state) => state.tilePosition)
  const phase = usePlayerStore((state) => state.motion.phase)
  const rollSpeed = usePlayerTuning((state) => state.rollSpeed)
  const unlockedIds = useAbilitiesRuntime((state) => state.unlockedIds)
  useAbilitiesLifecycleTick(ready)

  useEffect(() => {
    if (!level) return
    const mounted = gamePrototypeMountLevel(level)
    session.current = mounted
    const result = mounted.reset()
    setReady(result.ok)
    setStatus(result.ok ? "Level rules applied" : result.reason)
    return () => {
      session.current = null
      mounted.dispose()
    }
  }, [level])

  if (!level) return <main>Unknown level</main>
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b p-3 text-sm">
        <div>
          <h1 className="font-medium">{level.label}</h1>
          <p className="text-muted-foreground text-xs" role="status">
            {status}
          </p>
          <p className="text-muted-foreground text-xs" data-level-player>
            Tile {tile.tileX}, {tile.tileZ} · {phase} · {rollSpeed} m/s
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={GAME_ROUTES.home}
            className="underline underline-offset-4"
          >
            Game home
          </Link>
          {Object.values(GAME_LEVEL_REGISTRY).map((item) => (
            <Link
              key={item.id}
              href={GAME_ROUTES.level(item.id)}
              aria-current={item.id === level.id ? "page" : undefined}
              className="underline underline-offset-4"
            >
              {item.label}
            </Link>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const result = session.current?.reset()
              if (!result) return
              setReady(result.ok)
              setStatus(result.ok ? "Level rules applied" : result.reason)
            }}
          >
            Reset level
          </Button>
        </div>
      </header>
      <section className="flex shrink-0 flex-wrap items-center gap-2 border-b p-3 text-xs">
        <p>
          <strong>Movements:</strong>{" "}
          {level.movements
            .map((id) => GAME_CONTENT_REGISTRY.player.movements[id].label)
            .join(", ")}
        </p>
        <p>
          <strong>Blocks:</strong> {level.blocks.join(", ")}
        </p>
        <p>
          <strong>Attributes:</strong> HP {level.attributes.hp} · EP{" "}
          {level.attributes.ep} · MP {level.attributes.mp}
        </p>
      </section>
      <section className="flex shrink-0 flex-wrap items-center gap-2 border-b p-3">
        {Object.values(GAME_CONTENT_REGISTRY.player.abilities).map(
          (ability) => (
            <Button
              key={ability.id}
              size="sm"
              variant="outline"
              disabled={
                !ready || phase === "respawning" || !unlockedIds.has(ability.id)
              }
              onClick={() => {
                const result = abilityRequestActivate({
                  abilityId: ability.id,
                  direction: ability.targeting === "direction" ? "right" : null,
                })
                setStatus(
                  result.ok
                    ? `${ability.label}: ${result.detail}`
                    : `${ability.label}: ${result.reason}`
                )
              }}
            >
              {ability.label}
              {unlockedIds.has(ability.id) ? "" : " · locked"}
            </Button>
          )
        )}
      </section>
      {ready && <ShellSceneInset />}
    </div>
  )
}
