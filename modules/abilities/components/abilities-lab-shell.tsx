"use client"

import { useAbilitiesLifecycleTick } from "@modules/abilities/hooks/abilities-use-lifecycle-tick"
import {
  abilitiesPeekRuntime,
  abilitiesRuntimeBindSession,
  abilitiesRuntimeResetProgression,
} from "@modules/abilities/stores/abilities-runtime-store"
import { abilitiesLabBuildArena } from "@modules/abilities/utils/abilities-lab-volume"
import {
  ABILITY_DEFINITION_BY_ID,
  ABILITY_DEFINITIONS,
} from "@modules/abilities/utils/ability-default-registry"
import {
  abilityRequestActivate,
  abilityRequestCancel,
} from "@modules/abilities/utils/ability-request-activate"
import { abilityResolveCosts } from "@modules/abilities/utils/ability-resource-bridge"
import { abilityResolveTargetTile } from "@modules/abilities/utils/ability-validate-activation"
import {
  GameplayPlayerHud,
  gameplayAttributesResetToDefaults,
  gameplayPeekEvents,
} from "@modules/gameplay"
import { gameplayRegisterPlayerResourceActions } from "@modules/gameplay/utils/gameplay-player-resource-actions"
import {
  PlayerTouchDirectionalPad,
  playerRequestRespawn,
  playerSetInputBlocked,
} from "@modules/player"
import { playerHeldDirection } from "@modules/player/utils/player-directional-input"
import { SceneCanvasShellFallback } from "@modules/scene"
import {
  worldAttachGameSession,
  worldAttemptAtomicSessionReplacement,
  worldDetachGameSession,
} from "@modules/world"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import dynamic from "next/dynamic"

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

import { useCallback, useEffect, useMemo, useState } from "react"

const GameplayPlayerAttributesInspector = dynamic(
  () =>
    import("@modules/gameplay").then((m) => ({
      default: m.GameplayPlayerAttributesInspector,
    })),
  { ssr: false }
)

function cooldownLabel(abilityId: string): string {
  const ends = abilitiesPeekRuntime().cooldownEndsAtMs[abilityId] ?? 0
  const remain = Math.max(0, ends - Date.now())
  if (remain <= 0) return "Ready"
  return `${(remain / 1000).toFixed(1)}s`
}

export function AbilitiesLabShell() {
  const [, bump] = useState(0)
  const [selectedId, setSelectedId] = useState(ABILITY_DEFINITIONS[0]?.id ?? "")
  const [status, setStatus] = useState("Loading arena…")
  useAbilitiesLifecycleTick()

  useEffect(() => {
    worldAttachGameSession()
    const unregister = gameplayRegisterPlayerResourceActions()
    const layout = abilitiesLabBuildArena()
    const result = worldAttemptAtomicSessionReplacement({
      kind: "volume",
      volume: layout.volume,
      configuredSpawnTile: layout.spawn,
      bounds: layout.bounds,
    })
    if (result.ok) {
      abilitiesRuntimeBindSession(result.sessionGeneration)
      gameplayAttributesResetToDefaults()
      playerRequestRespawn(layout.spawn)
      setStatus(`Arena ready (session gen ${result.sessionGeneration})`)
    } else {
      setStatus(`Failed: ${result.reason}`)
    }
    playerSetInputBlocked(false)
    const id = window.setInterval(() => bump((n) => n + 1), 500)
    return () => {
      window.clearInterval(id)
      unregister()
      worldDetachGameSession()
    }
  }, [])

  const selected = ABILITY_DEFINITION_BY_ID[selectedId]
  const costs = useMemo(
    () => (selected ? abilityResolveCosts(selected) : null),
    [selected]
  )

  const activate = useCallback(() => {
    if (!selected) return
    const direction =
      selected.targeting === "direction" ? playerHeldDirection() : null
    const result = abilityRequestActivate({
      abilityId: selected.id,
      direction,
    })
    setStatus(
      result.ok ? `Activated: ${result.detail}` : `Failed: ${result.reason}`
    )
    bump((n) => n + 1)
  }, [selected])

  const cancelActive = useCallback(() => {
    if (!selected) return
    const result = abilityRequestCancel(selected.id)
    setStatus(result.ok ? "Cancelled" : result.reason)
    bump((n) => n + 1)
  }, [selected])

  const resetLab = useCallback(() => {
    abilitiesRuntimeResetProgression()
    gameplayAttributesResetToDefaults()
    const layout = abilitiesLabBuildArena()
    const result = worldAttemptAtomicSessionReplacement({
      kind: "volume",
      volume: layout.volume,
      configuredSpawnTile: layout.spawn,
      bounds: layout.bounds,
    })
    if (result.ok) {
      abilitiesRuntimeBindSession(result.sessionGeneration)
      playerRequestRespawn(layout.spawn)
      setStatus("Lab reset")
    }
    bump((n) => n + 1)
  }, [])

  const targetingPreview = useMemo(() => {
    const dir = playerHeldDirection()
    if (!selected) return "—"
    if (selected.targeting === "self") return "Self"
    if (selected.targeting === "direction") {
      const tile = dir
        ? abilityResolveTargetTile(dir, selected.rangeTiles)
        : null
      return dir
        ? `Direction ${dir} → tile (${tile?.tileX ?? "?"}, ${tile?.tileZ ?? "?"})`
        : "Hold WASD for direction"
    }
    return selected.targeting
  }, [selected])

  const recentAbilityEvents = gameplayPeekEvents()
    .filter((e) => e.kind.startsWith("ability."))
    .slice(-8)
    .reverse()

  const diagnostic = abilitiesPeekRuntime().lastDiagnostics

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4 p-4 lg:flex-row">
      <section className="flex min-h-[40vh] min-w-0 flex-1 flex-col gap-2">
        <header>
          <h1 className="text-lg font-semibold">Ability Lab</h1>
          <p className="text-muted-foreground text-sm">
            Isolated ability manager — uses shared engine; no adventure
            scenarios.
          </p>
        </header>
        <div className="border-border relative min-h-[280px] flex-1 overflow-hidden rounded-md border">
          <SceneGameCanvas placement="inset" />
          <GameplayPlayerHud />
          <PlayerTouchDirectionalPad />
          <div className="bg-background/80 pointer-events-none absolute top-2 left-2 rounded-md px-2 py-1 text-xs shadow-sm">
            Target: {targetingPreview}
          </div>
        </div>
        <output className="text-muted-foreground text-xs">{status}</output>
      </section>
      <aside className="border-border flex w-full shrink-0 flex-col gap-3 overflow-y-auto rounded-md border p-3 lg:w-[420px]">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Abilities</CardTitle>
            <CardDescription>
              Select and activate with held direction.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {ABILITY_DEFINITIONS.map((def) => {
              const active = def.id === selectedId
              return (
                <Button
                  key={def.id}
                  type="button"
                  variant={active ? "default" : "outline"}
                  className="h-auto justify-start py-2 text-left"
                  onClick={() => setSelectedId(def.id)}
                >
                  <span className="flex flex-col gap-0.5">
                    <span className="font-medium">{def.label}</span>
                    <span className="text-muted-foreground text-xs">
                      {def.category} · CD {cooldownLabel(def.id)}
                    </span>
                  </span>
                </Button>
              )
            })}
            <div className="flex gap-2 pt-1">
              <Button type="button" onClick={activate}>
                Activate
              </Button>
              <Button type="button" variant="secondary" onClick={cancelActive}>
                Cancel
              </Button>
              <Button type="button" variant="outline" onClick={resetLab}>
                Reset lab
              </Button>
            </div>
          </CardContent>
        </Card>
        {selected && costs ? (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Requirements</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1 text-xs">
              {costs.ep ? (
                <Badge variant="secondary">EP {costs.ep}</Badge>
              ) : null}
              {costs.mp ? (
                <Badge variant="secondary">MP {costs.mp}</Badge>
              ) : null}
              {costs.hp ? (
                <Badge variant="secondary">HP {costs.hp}</Badge>
              ) : null}
              <Badge variant="outline">{selected.targeting}</Badge>
            </CardContent>
          </Card>
        ) : null}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Diagnostics</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground space-y-1 text-xs">
            {diagnostic ? (
              <p>
                Last {diagnostic.phase}: {diagnostic.abilityId} —{" "}
                {diagnostic.detail}
              </p>
            ) : (
              <p>No activation yet.</p>
            )}
            <ul className="list-disc pl-4">
              {recentAbilityEvents.map((event) => (
                <li key={event.id}>
                  {event.kind} ({event.detail})
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <GameplayPlayerAttributesInspector />
      </aside>
    </div>
  )
}
