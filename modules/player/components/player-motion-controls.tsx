"use client"

import {
  PLAYER_MOTION_DEFAULTS,
  PLAYER_TUNING_FIELDS,
} from "@modules/player/player-physics.constants"
import {
  usePlayerStore,
  usePlayerTuning,
} from "@modules/player/stores/player-store"
import {
  VOXEL_CUBE_BODY,
  voxelTileToWorldPosition,
  voxelWorldToCellCoord,
} from "@modules/voxel"
import {
  WORLD_TERRAIN_SCENARIOS,
  worldLoadTerrainScenario,
  worldPeekGameSession,
  worldResetSessionToSeededFixture,
} from "@modules/world"
import { Button } from "@workspace/ui/components/button"
import { Slider } from "@workspace/ui/components/slider"
import { Switch } from "@workspace/ui/components/switch"
import { memo, useState } from "react"

const fields = Object.keys(
  PLAYER_TUNING_FIELDS
) as (keyof typeof PLAYER_TUNING_FIELDS)[]

function removeSupport() {
  const session = worldPeekGameSession()
  const { supportTopYMeters, tilePosition } = usePlayerStore.getState()
  if (!session || supportTopYMeters === null) return false
  const point = voxelTileToWorldPosition(tilePosition)
  point.y = supportTopYMeters - VOXEL_CUBE_BODY.cubeHalfExtentMeters
  return session.volume.removeBlock(voxelWorldToCellCoord(point))
}

export const PlayerMotionControls = memo(function PlayerMotionControls({
  lab = false,
}: Readonly<{ lab?: boolean }>) {
  const tuning = usePlayerTuning()
  const [notice, setNotice] = useState("")
  return (
    <div className="flex flex-col gap-3 text-xs">
      <p className="text-muted-foreground">
        Changes apply on the next move. Launch speed overrides height when
        nonzero.
      </p>
      {fields.map((key) => {
        const [label, min, max, step] = PLAYER_TUNING_FIELDS[key]
        return (
          <Slider
            key={key}
            value={tuning[key]}
            getAriaLabel={() => label}
            min={min}
            max={max}
            step={step}
            onValueChange={(value) => {
              if (typeof value === "number" && Number.isFinite(value))
                usePlayerTuning.setState({ [key]: value })
            }}
          >
            <div className="mb-1 flex justify-between">
              <span>{label}</span>
              <span className="tabular-nums">{tuning[key]}</span>
            </div>
          </Slider>
        )
      })}
      <div className="flex items-center justify-between">
        Roll off ledges
        <Switch
          aria-label="Roll off ledges"
          checked={tuning.allowDrops}
          onCheckedChange={(allowDrops) =>
            usePlayerTuning.setState({ allowDrops })
          }
        />
      </div>
      <Button
        variant="outline"
        size="sm"
        type="button"
        onClick={() => usePlayerTuning.setState(PLAYER_MOTION_DEFAULTS, true)}
      >
        Reset physics
      </Button>
      {!lab && (
        <>
          <p className="text-muted-foreground">
            Presets replace the playfield. Move right (+X) from spawn. Export
            custom worlds first.
          </p>
          <div className="flex flex-wrap gap-1">
            {WORLD_TERRAIN_SCENARIOS.map((kind) => (
              <Button
                type="button"
                variant="outline"
                size="sm"
                key={kind}
                onClick={() => {
                  const result = worldLoadTerrainScenario(kind)
                  setNotice(
                    result.ok
                      ? `${kind} loaded`
                      : `Load failed: ${result.reason}`
                  )
                }}
              >
                {kind}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() =>
                setNotice(
                  worldResetSessionToSeededFixture().ok
                    ? "Flat world loaded"
                    : "No active world"
                )
              }
            >
              Flat
            </Button>
          </div>
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={() =>
              setNotice(
                removeSupport() ? "Support removed" : "No support to remove"
              )
            }
          >
            Remove support
          </Button>
          <output>{notice}</output>
        </>
      )}
    </div>
  )
})
