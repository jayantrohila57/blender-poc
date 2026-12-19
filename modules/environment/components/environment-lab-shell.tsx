"use client"

import {
  ENVIRONMENT_BIOME_IDS,
  ENVIRONMENT_MIXED_BIOME_DEMO_CONFIG,
  ENVIRONMENT_WORLD_SIZE_PRESETS,
  type EnvironmentBiomeId,
  type EnvironmentGenerationDiagnostics,
  type EnvironmentWorldGenerationConfig,
  type EnvironmentWorldSizePresetId,
  environmentCreateBiomeDemoConfig,
  environmentLoadSessionAsync,
} from "@modules/environment"
import { playerRequestRespawn, playerSetInputBlocked } from "@modules/player"
import { SceneCanvasShellFallback } from "@modules/scene"
import {
  worldAttachGameSession,
  worldDetachGameSession,
  worldGetGameSession,
} from "@modules/world"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Slider } from "@workspace/ui/components/slider"
import dynamic from "next/dynamic"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

const SceneGameCanvas = dynamic(
  () =>
    import("@modules/scene").then((module) => ({
      default: module.SceneGameCanvas,
    })),
  {
    ssr: false,
    loading: () => <SceneCanvasShellFallback placement="inset" />,
  }
)

const SIZE_PRESET_IDS = Object.keys(
  ENVIRONMENT_WORLD_SIZE_PRESETS
) as EnvironmentWorldSizePresetId[]

function sliderValue(
  value: number | readonly number[],
  fallback: number
): number {
  if (typeof value === "number") return value
  return value[0] ?? fallback
}

function EnvironmentLabControlsInner() {
  const [biomeId, setBiomeId] = useState<EnvironmentBiomeId>("forest")
  const [seed, setSeed] = useState(42)
  const [sizePreset, setSizePreset] =
    useState<EnvironmentWorldSizePresetId>("small-48")
  const [terrainRoughness, setTerrainRoughness] = useState(1)
  const [generationDensity, setGenerationDensity] = useState(1)
  const [useMixedBiomes, setUseMixedBiomes] = useState(false)
  const [status, setStatus] = useState("Ready")
  const [busy, setBusy] = useState(false)
  const [progressPct, setProgressPct] = useState<number | null>(null)
  const [diagnostics, setDiagnostics] =
    useState<EnvironmentGenerationDiagnostics | null>(null)
  const initialMount = useRef(true)

  const config = useMemo((): EnvironmentWorldGenerationConfig => {
    if (useMixedBiomes) {
      return {
        ...ENVIRONMENT_MIXED_BIOME_DEMO_CONFIG,
        seed,
        terrainRoughness,
        generationDensity,
      }
    }
    return {
      ...environmentCreateBiomeDemoConfig(biomeId, sizePreset, seed),
      terrainRoughness,
      generationDensity,
    }
  }, [
    biomeId,
    generationDensity,
    seed,
    sizePreset,
    terrainRoughness,
    useMixedBiomes,
  ])

  useEffect(() => {
    worldAttachGameSession()
    playerSetInputBlocked(false)
    return () => {
      worldDetachGameSession()
    }
  }, [])

  const regenerate = useCallback(async () => {
    setBusy(true)
    setProgressPct(0)
    setStatus("Generating environment…")
    try {
      const loaded = await environmentLoadSessionAsync(config, {
        onProgress: (progress) => {
          const pct =
            progress.tilesTotal > 0
              ? Math.round(
                  (progress.tilesCompleted / progress.tilesTotal) * 100
                )
              : 0
          setProgressPct(pct)
        },
      })

      if (!loaded.session.ok) {
        setStatus(`Session replacement failed: ${loaded.session.reason}`)
        return
      }

      setDiagnostics(loaded.generation.diagnostics)
      const spawn = worldGetGameSession().getSpawnState().resolvedTile
      if (spawn) playerRequestRespawn(spawn)

      setStatus(
        `Loaded ${useMixedBiomes ? "mixed biomes" : biomeId} — ${loaded.generation.diagnostics.durationMs} ms, ${loaded.generation.diagnostics.tilesGenerated} tiles`
      )
      setProgressPct(100)
    } finally {
      setBusy(false)
      setTimeout(() => setProgressPct(null), 800)
    }
  }, [biomeId, config, useMixedBiomes])

  useEffect(() => {
    if (!initialMount.current) return
    initialMount.current = false
    void regenerate()
  }, [regenerate])

  const loadRepresentativeBiomes = useCallback((id: EnvironmentBiomeId) => {
    setUseMixedBiomes(false)
    setBiomeId(id)
    setSizePreset("small-48")
  }, [])

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4 p-4 lg:flex-row">
      <section className="flex min-h-[40vh] min-w-0 flex-1 flex-col gap-2">
        <header>
          <h1 className="text-lg font-semibold">Environment Lab</h1>
          <p className="text-muted-foreground text-sm">
            Seed-based biome terrain, structures, and water — uses production
            world session and voxel registries.
          </p>
        </header>
        <div className="border-border relative min-h-[280px] flex-1 overflow-hidden rounded-md border">
          <SceneGameCanvas placement="inset" />
        </div>
        <output className="text-muted-foreground text-xs">{status}</output>
        {progressPct !== null ? (
          <p className="text-muted-foreground text-xs">
            Progress: {progressPct}%
          </p>
        ) : null}
        {diagnostics ? (
          <pre className="bg-muted text-muted-foreground max-h-32 overflow-auto rounded-md p-2 text-[10px]">
            {JSON.stringify(diagnostics, null, 2)}
          </pre>
        ) : null}
      </section>
      <aside className="border-border flex w-full shrink-0 flex-col gap-3 rounded-md border p-3 lg:w-[420px]">
        <h2 className="text-sm font-medium">Generation</h2>
        <div className="grid gap-2">
          <Label htmlFor="environment-lab-seed">Seed</Label>
          <Input
            id="environment-lab-seed"
            type="number"
            value={seed}
            onChange={(event) => setSeed(Number(event.target.value) || 0)}
          />
        </div>
        <div className="grid gap-2">
          <Label>World size</Label>
          <Select
            value={sizePreset}
            onValueChange={(value) =>
              setSizePreset(value as EnvironmentWorldSizePresetId)
            }
            disabled={useMixedBiomes}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SIZE_PRESET_IDS.map((id) => (
                <SelectItem key={id} value={id}>
                  {ENVIRONMENT_WORLD_SIZE_PRESETS[id].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label>Biome</Label>
          <Select
            value={biomeId}
            onValueChange={(value) => setBiomeId(value as EnvironmentBiomeId)}
            disabled={useMixedBiomes}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ENVIRONMENT_BIOME_IDS.map((id) => (
                <SelectItem key={id} value={id}>
                  {id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={useMixedBiomes}
            onChange={(event) => setUseMixedBiomes(event.target.checked)}
          />
          Multi-biome demo (forest + mountains + valleys + desert)
        </label>
        <div className="grid gap-1">
          <Label>Terrain roughness ({terrainRoughness.toFixed(2)})</Label>
          <Slider
            min={0.25}
            max={1.75}
            step={0.05}
            value={[terrainRoughness]}
            onValueChange={(value) =>
              setTerrainRoughness(sliderValue(value, 1))
            }
          />
        </div>
        <div className="grid gap-1">
          <Label>Structure density ({generationDensity.toFixed(2)})</Label>
          <Slider
            min={0}
            max={1.5}
            step={0.05}
            value={[generationDensity]}
            onValueChange={(value) =>
              setGenerationDensity(sliderValue(value, 1))
            }
          />
        </div>
        <Button type="button" disabled={busy} onClick={() => void regenerate()}>
          Regenerate
        </Button>
        <h2 className="text-sm font-medium">Representative biomes</h2>
        <div className="flex max-h-48 flex-col gap-1 overflow-y-auto">
          {ENVIRONMENT_BIOME_IDS.map((id) => (
            <Button
              key={id}
              type="button"
              size="sm"
              variant={
                biomeId === id && !useMixedBiomes ? "default" : "outline"
              }
              className="justify-start capitalize"
              onClick={() => loadRepresentativeBiomes(id)}
            >
              {id}
            </Button>
          ))}
        </div>
      </aside>
    </div>
  )
}

export function EnvironmentLabShell() {
  return <EnvironmentLabControlsInner />
}
