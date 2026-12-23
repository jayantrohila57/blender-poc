"use client"

import {
  GAME_CONTENT_REGISTRY,
  GAME_LEVEL_REGISTRY,
  type GameLevelProfile,
  gameLevelById,
} from "@assets/registry"
import {
  abilityRequestActivate,
  useAbilitiesLifecycleTick,
  useAbilitiesRuntime,
} from "@modules/abilities"
import { MapExplorationOverlay } from "@modules/map"
import {
  usePlayerInputPreferences,
  usePlayerStore,
  usePlayerTouchPadVisible,
  usePlayerTuning,
} from "@modules/player"
import type { LoadedGameSave } from "@modules/save"
import { useGameUiPreferences } from "@modules/shell"
import type { WorldFlatGroundProfile } from "@modules/world"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { GameCheckpointFeedback } from "@/components/game-checkpoint-feedback"
import {
  GamePickupFeedback,
  GamePickupTestControls,
} from "@/components/game-pickup-feedback"
import { GamePlayHud } from "@/components/game-play-hud"
import { GameSceneMenu } from "@/components/game-scene-menu"
import {
  GameChapterEnding,
  GameChapterObjective,
  GameStoryEncounter,
} from "@/components/game-story-encounter"
import { GameZoneBanner } from "@/components/game-zone-banner"
import { useAdventureSave } from "@/hooks/use-adventure-save"
import { useGameWorldSession } from "@/hooks/use-game-world-session"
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

export function GameLevelClient({
  levelId,
  adventure,
  onRegionAdvanced,
}: Readonly<{
  levelId: string
  adventure?: LoadedGameSave
  onRegionAdvanced?: (save: LoadedGameSave) => void
}>) {
  const router = useRouter()
  const level = gameLevelById(levelId)
  const { ready, status, reset } = useGameWorldSession(
    level,
    adventure?.snapshot
  )
  const [message, setMessage] = useState("")
  const [inspect, setInspect] = useState(false)
  const tile = usePlayerStore((s) => s.tilePosition)
  const phase = usePlayerStore((s) => s.motion.phase)
  const rollSpeed = usePlayerTuning((s) => s.rollSpeed)
  const showResourceHud = useGameUiPreferences((s) => s.showResourceHud)
  const showControlHints = useGameUiPreferences((s) => s.showControlHints)
  const touchVisible = useGameTouchVisible(Boolean(level?.flatGround))
  const touchPosition = usePlayerInputPreferences().touchPad.position
  const unlockedIds = useAbilitiesRuntime((s) => s.unlockedIds)
  const { save, saveBusy, saveNotice, reload, advance } = useAdventureSave(
    adventure,
    ready
  )
  useAbilitiesLifecycleTick(ready)
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(""), 3200)
    return () => window.clearTimeout(timer)
  }, [message])
  async function resetLevel() {
    try {
      const snapshot = await reload()
      const result = reset(snapshot)
      setMessage(result.ready ? "Checkpoint restored" : result.message)
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e))
    }
  }
  async function saveAndGo(path: string) {
    if (await save(true)) router.push(path)
  }
  async function advanceChapter(nextId: string) {
    const next = gameLevelById(nextId)
    if (!next?.flatGround) throw new Error("The next region is not ready.")
    if (onRegionAdvanced) {
      onRegionAdvanced(await advance(next.id, next.flatGround, next.objectives))
    } else router.push(GAME_ROUTES.level(next.id))
  }
  if (!level) return <main>Unknown level</main>
  const abilities = Object.values(
    GAME_CONTENT_REGISTRY.player.abilities
  ).filter((a) => unlockedIds.has(a.id))
  const showJump = level.movements.includes("jumping")
  const navigation = adventure
    ? {
        onSave: () => void save(true),
        onReturn: () => void saveAndGo(GAME_ROUTES.home),
        onSettings: () => void saveAndGo(GAME_ROUTES.settings),
        resetLabel: "Reload checkpoint",
      }
    : { resetLabel: "Reset level" }
  return (
    <main className="cube-stage relative flex min-h-0 flex-1 overflow-hidden">
      {ready ? (
        <ShellSceneInset
          showHud={false}
          gameTouchControls
          showJumpControl={showJump}
          forceTouchControls={Boolean(level.flatGround)}
        />
      ) : (
        <div
          className="absolute inset-0 grid place-items-center text-[var(--cube-muted)]"
          role="status"
        >
          <div className="flex flex-col items-center gap-4 p-6 text-center">
            {status}
            <Link
              href={adventure ? GAME_ROUTES.saves : GAME_ROUTES.home}
              className="cube-action px-4 py-2"
            >
              Return to menu
            </Link>
          </div>
        </div>
      )}
      <GameProgressRail
        ready={ready}
        level={level}
        showResourceHud={showResourceHud}
      />
      <ExplorationMapSlot ready={ready} ground={level.flatGround} />
      <GameZoneBanner />
      <GamePickupFeedback />
      <GameCheckpointFeedback />
      <GameStoryEncounter />
      <GameChapterEnding
        chapter={level.chapter}
        onContinue={advanceChapter}
        preview={!adventure}
      />
      <GameSceneMenu
        diagnosticsOpen={inspect}
        onToggleDiagnostics={() => setInspect((v) => !v)}
        {...navigation}
        onReset={() => void resetLevel()}
        saving={saveBusy}
      />
      {saveNotice && (
        <p
          role="status"
          className="cube-overlay pointer-events-none absolute top-4 left-1/2 z-20 max-w-[calc(100%-2rem)] -translate-x-1/2 px-3 py-2 text-xs text-[var(--cube-muted)]"
        >
          {saveNotice}
        </p>
      )}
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
          <MovementHint
            showJump={showJump}
            visible={!touchVisible && showControlHints}
          />
        </div>
      )}
      {inspect && (
        <aside className="bg-background text-foreground absolute top-20 right-4 bottom-24 z-40 w-[min(22rem,calc(100%-2rem))] overflow-y-auto rounded-md border p-3 shadow-xl">
          <p className="text-muted-foreground text-xs" data-level-player>
            Tile {tile.tileX}, {tile.tileZ} · {phase} · {rollSpeed} m/s
          </p>
          <GamePoseDiagnostic />
          <GamePickupTestControls />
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

function MovementHint({
  showJump,
  visible,
}: Readonly<{ showJump: boolean; visible: boolean }>) {
  if (!visible) return null
  return (
    <p className="cube-overlay hidden px-3 py-1.5 text-xs text-[var(--cube-muted)] md:block">
      WASD / arrow keys to move{showJump ? " · Space to jump" : ""}
    </p>
  )
}

function ExplorationMapSlot({
  ready,
  ground,
}: Readonly<{ ready: boolean; ground?: WorldFlatGroundProfile }>) {
  return ready && ground ? <MapExplorationOverlay ground={ground} /> : null
}

function useGameTouchVisible(forceVisible: boolean) {
  const preferred = usePlayerTouchPadVisible()
  return preferred || forceVisible
}

/** Mounted only with the developer inspector, keeping per-step updates out of the normal HUD. */
function GamePoseDiagnostic() {
  const position = usePlayerStore((s) => s.position)
  const rotation = usePlayerStore((s) => s.orientationQuaternion)
  return (
    <output
      className="text-muted-foreground text-xs tabular-nums"
      data-player-pose={JSON.stringify({ position, rotation })}
    >
      World {position.x.toFixed(2)}, {position.y.toFixed(2)},{" "}
      {position.z.toFixed(2)}
    </output>
  )
}

function GameProgressRail({
  ready,
  level,
  showResourceHud,
}: Readonly<{
  ready: boolean
  level: GameLevelProfile
  showResourceHud: boolean
}>) {
  if (!ready) return null
  return (
    <div className="pointer-events-none absolute top-4 left-4 z-20 flex max-h-[calc(100%-2rem)] w-[min(10rem,45%)] flex-col gap-2 sm:top-6 sm:left-6 sm:w-52">
      {showResourceHud && <GamePlayHud label={level.label} embedded />}
      <GameChapterObjective level={level} ready={ready} />
    </div>
  )
}
