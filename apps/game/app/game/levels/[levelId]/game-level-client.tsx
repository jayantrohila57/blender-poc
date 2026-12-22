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
import {
  usePlayerInputPreferences,
  usePlayerStore,
  usePlayerTouchPadVisible,
  usePlayerTuning,
} from "@modules/player"
import { useGameUiPreferences } from "@modules/shell"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { GamePlayHud } from "@/components/game-play-hud"
import { GameSceneMenu } from "@/components/game-scene-menu"
import { GAME_ROUTES } from "@/lib/game-routes"

const ShellSceneInset = dynamic(
  () => import("@modules/shell").then((module) => module.ShellSceneInset),
  { ssr: false }
)
const Inspectors = dynamic(
  () =>
    import("@/components/shell-secondary-inspectors").then(
      (module) => module.ShellSecondaryInspectors
    ),
  { ssr: false }
)

export function GameLevelClient({ levelId }: Readonly<{ levelId: string }>) {
  const level = gameLevelById(levelId)
  const session = useRef<ReturnType<typeof gamePrototypeMountLevel> | null>(
    null
  )
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState("Loading level…")
  const [message, setMessage] = useState("")
  const [inspect, setInspect] = useState(false)
  const tile = usePlayerStore((s) => s.tilePosition)
  const phase = usePlayerStore((s) => s.motion.phase)
  const rollSpeed = usePlayerTuning((s) => s.rollSpeed)
  const showResourceHud = useGameUiPreferences((s) => s.showResourceHud)
  const showControlHints = useGameUiPreferences((s) => s.showControlHints)
  const touchVisible = usePlayerTouchPadVisible()
  const touchPosition = usePlayerInputPreferences().touchPad.position
  const unlockedIds = useAbilitiesRuntime((s) => s.unlockedIds)
  useAbilitiesLifecycleTick(ready)
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(""), 3200)
    return () => window.clearTimeout(timer)
  }, [message])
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
  const abilities = Object.values(
    GAME_CONTENT_REGISTRY.player.abilities
  ).filter((a) => unlockedIds.has(a.id))
  const showJump = level.movements.includes("jumping")
  return (
    <main className="cube-stage relative flex min-h-0 flex-1 overflow-hidden">
      {ready ? (
        <ShellSceneInset
          showHud={false}
          gameTouchControls
          showJumpControl={showJump}
        />
      ) : (
        <div
          className="absolute inset-0 grid place-items-center text-[var(--cube-muted)]"
          role="status"
        >
          {status}
        </div>
      )}
      {ready && showResourceHud && <GamePlayHud label={level.label} />}
      <GameSceneMenu
        diagnosticsOpen={inspect}
        onToggleDiagnostics={() => setInspect((v) => !v)}
        onReset={() => {
          const result = session.current?.reset()
          if (!result) return
          setReady(result.ok)
          setStatus(result.ok ? "Level rules applied" : result.reason)
          setMessage(result.ok ? "Level restarted" : result.reason)
        }}
      />
      {ready && (
        <div
          className={`pointer-events-none absolute inset-x-0 z-20 flex flex-col items-center gap-2 px-4 ${touchVisible ? `bottom-60 sm:bottom-64 landscape:bottom-5 ${touchPosition === "right" ? "landscape:pr-64 landscape:pl-20" : "landscape:pr-20 landscape:pl-64"}` : "bottom-5"}`}
        >
          {message && (
            <p role="status" className="cube-overlay px-3 py-2 text-xs">
              {message}
            </p>
          )}
          {abilities.length > 0 && (
            <div className="cube-overlay pointer-events-auto flex max-w-full flex-wrap justify-center gap-1 p-1.5">
              {abilities.map((ability) => (
                <button
                  key={ability.id}
                  type="button"
                  disabled={phase === "respawning"}
                  className="cube-menu-item min-h-10 px-3 text-xs font-medium disabled:opacity-40"
                  onClick={() => {
                    const result = abilityRequestActivate({
                      abilityId: ability.id,
                      direction:
                        ability.targeting === "direction" ? "right" : null,
                    })
                    setMessage(
                      result.ok
                        ? `${ability.label} activated`
                        : `${ability.label}: ${result.reason}`
                    )
                  }}
                >
                  {ability.label}
                </button>
              ))}
            </div>
          )}
          {!touchVisible && showControlHints && (
            <p className="cube-overlay hidden px-3 py-1.5 text-xs text-[var(--cube-muted)] md:block">
              WASD / arrow keys to move{showJump ? " · Space to jump" : ""}
            </p>
          )}
        </div>
      )}
      {inspect && (
        <aside className="bg-background text-foreground absolute top-20 right-4 bottom-24 z-40 w-[min(22rem,calc(100%-2rem))] overflow-y-auto rounded-md border p-3 shadow-xl">
          <p className="text-muted-foreground text-xs" data-level-player>
            Tile {tile.tileX}, {tile.tileZ} · {phase} · {rollSpeed} m/s
          </p>
          <p className="text-muted-foreground text-xs">{status}</p>
          <p className="py-2 text-xs">
            Movements:{" "}
            {level.movements
              .map((id) => GAME_CONTENT_REGISTRY.player.movements[id].label)
              .join(", ")}
            <br />
            Blocks: {level.blocks.join(", ")}
          </p>
          <div className="flex flex-wrap gap-2 border-y py-2 text-xs">
            {Object.values(GAME_LEVEL_REGISTRY).map((item) => (
              <Link
                key={item.id}
                href={GAME_ROUTES.level(item.id)}
                className="underline"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <Inspectors />
          <button
            type="button"
            onClick={() => setInspect(false)}
            className="text-muted-foreground mt-2 text-xs underline"
          >
            Close diagnostics
          </button>
        </aside>
      )}
    </main>
  )
}
