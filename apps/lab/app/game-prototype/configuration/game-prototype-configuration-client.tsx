"use client"

import { SHELL_INSET_MAIN_CLASS } from "@features/header"
import {
  ENVIRONMENT_BIOME_IDS,
  ENVIRONMENT_WORLD_SIZE_PRESETS,
} from "@modules/environment"
import {
  GAME_PROTOTYPE_DEFAULT_CONFIG,
  gamePrototypePatchConfig,
  gamePrototypePeekRuntime,
  gamePrototypePublishSession,
  gamePrototypeReplaceWorldGeneration,
  gamePrototypeSetStatusMessage,
} from "@modules/game-prototype"
import { Button } from "@workspace/ui/components/button"
import { Label } from "@workspace/ui/components/label"
import { SidebarInset } from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import { useState } from "react"
import { GamePrototypeNav } from "@/components/game-prototype/game-prototype-nav"
import { LabShellLayout } from "@/components/lab-shell-layout"

export function GamePrototypeConfigurationClient() {
  const [seed, setSeed] = useState(
    String(GAME_PROTOTYPE_DEFAULT_CONFIG.world.generation.seed)
  )
  const [size, setSize] = useState<"100" | "48" | "128">("100")
  const [biome, setBiome] = useState(
    GAME_PROTOTYPE_DEFAULT_CONFIG.world.generation.composition.primaryBiomeId
  )
  const [message, setMessage] = useState<string | null>(null)

  const applyConfig = () => {
    const widthTiles = size === "48" ? 48 : size === "128" ? 128 : 100
    const next = {
      ...gamePrototypePeekRuntime().config.world.generation,
      seed: Number(seed) || 42,
      widthTiles,
      depthTiles: widthTiles,
      composition: {
        ...gamePrototypePeekRuntime().config.world.generation.composition,
        primaryBiomeId: biome,
      },
    }
    gamePrototypeReplaceWorldGeneration(next)
    setMessage("Configuration saved (apply on next generate).")
  }

  const generateWorld = () => {
    applyConfig()
    const result = gamePrototypePublishSession(
      gamePrototypePeekRuntime().config.world
    )
    if (!result.ok) {
      setMessage(result.reason)
      gamePrototypeSetStatusMessage(result.reason)
      return
    }
    setMessage(
      `World generated. Spawn (${result.spawn.tileX}, ${result.spawn.tileZ}).`
    )
  }

  return (
    <LabShellLayout>
      <SidebarInset
        className={cn(SHELL_INSET_MAIN_CLASS, "min-h-0 min-w-0 flex-1")}
      >
        <GamePrototypeNav />
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
          <header className="space-y-1">
            <h1 className="text-xl font-semibold">Game configuration</h1>
            <p className="text-muted-foreground text-sm">
              World settings require regeneration. Live tuning (movement) is
              applied on session start.
            </p>
          </header>
          <dl className="grid gap-4 text-sm">
            <MotionlessField label="Seed">
              <input
                className="border-input bg-background rounded-md border px-3 py-2"
                value={seed}
                onChange={(event) => setSeed(event.target.value)}
              />
            </MotionlessField>
            <MotionlessField label="World size">
              <select
                className="border-input bg-background rounded-md border px-3 py-2"
                value={size}
                onChange={(event) =>
                  setSize(event.target.value as "100" | "48" | "128")
                }
              >
                <option value="48">
                  {ENVIRONMENT_WORLD_SIZE_PRESETS["small-48"].label}
                </option>
                <option value="100">100 × 100 m</option>
                <option value="128">
                  {ENVIRONMENT_WORLD_SIZE_PRESETS["medium-128"].label}
                </option>
              </select>
            </MotionlessField>
            <MotionlessField label="Primary biome">
              <select
                className="border-input bg-background rounded-md border px-3 py-2"
                value={biome}
                onChange={(event) =>
                  setBiome(event.target.value as typeof biome)
                }
              >
                {ENVIRONMENT_BIOME_IDS.map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
              </select>
            </MotionlessField>
          </dl>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={applyConfig}>
              Apply configuration
            </Button>
            <Button type="button" variant="outline" onClick={generateWorld}>
              Generate world
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                gamePrototypeReplaceWorldGeneration(
                  GAME_PROTOTYPE_DEFAULT_CONFIG.world.generation
                )
                setSeed(
                  String(GAME_PROTOTYPE_DEFAULT_CONFIG.world.generation.seed)
                )
                setSize("100")
                setBiome(
                  GAME_PROTOTYPE_DEFAULT_CONFIG.world.generation.composition
                    .primaryBiomeId
                )
                setMessage("Defaults restored.")
              }}
            >
              Restore defaults
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                const json = JSON.stringify(
                  gamePrototypePeekRuntime().config,
                  null,
                  2
                )
                void navigator.clipboard.writeText(json)
                setMessage("Configuration copied to clipboard.")
              }}
            >
              Export configuration
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                const raw = window.prompt(
                  "Paste game prototype configuration JSON"
                )
                if (!raw) return
                try {
                  const parsed = JSON.parse(raw) as ReturnType<
                    typeof gamePrototypePeekRuntime
                  >["config"]
                  gamePrototypePatchConfig({
                    ...GAME_PROTOTYPE_DEFAULT_CONFIG,
                    ...parsed,
                    world: {
                      ...GAME_PROTOTYPE_DEFAULT_CONFIG.world,
                      ...parsed.world,
                      preferredSpawnTile:
                        parsed.world.preferredSpawnTile ??
                        GAME_PROTOTYPE_DEFAULT_CONFIG.world.preferredSpawnTile,
                    },
                  })
                  gamePrototypeReplaceWorldGeneration(parsed.world.generation)
                  setSeed(String(parsed.world.generation.seed))
                  const width = parsed.world.generation.widthTiles
                  setSize(width === 48 ? "48" : width === 128 ? "128" : "100")
                  setBiome(parsed.world.generation.composition.primaryBiomeId)
                  setMessage("Configuration imported.")
                } catch {
                  setMessage("Invalid JSON — import failed.")
                }
              }}
            >
              Import configuration
            </Button>
          </div>
          {message ? (
            <p className="text-muted-foreground text-sm" role="status">
              {message}
            </p>
          ) : null}
        </div>
      </SidebarInset>
    </LabShellLayout>
  )
}

function MotionlessField({
  label,
  children,
}: Readonly<{ label: string; children: React.ReactNode }>) {
  return (
    <div className="grid gap-2 sm:grid-cols-[8rem_1fr] sm:items-center">
      <Label>{label}</Label>
      {children}
    </div>
  )
}
