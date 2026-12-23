"use client"

import { useEnvironmentLevelBiome } from "@modules/environment"
import { SceneEnvironmentDecorations } from "@modules/scene/components/scene-environment-decorations"
import { SceneExplorationTrail } from "@modules/scene/components/scene-exploration-trail"
import { SceneGroundFeatures } from "@modules/scene/components/scene-ground-features"
import { SceneResourcePickups } from "@modules/scene/components/scene-resource-pickups"
import { SceneStoryEncounters } from "@modules/scene/components/scene-story-encounters"
import { useSceneWorldSession } from "@modules/scene/components/scene-world-rig"
import { useSceneWorldVoxelSync } from "@modules/scene/components/scene-world-voxel-sync-provider"
import { SceneWorldZones } from "@modules/scene/components/scene-world-zones"
import { SCENE_CANVAS_LAYOUT } from "@modules/scene/scene.constants"
import {
  sceneAuthoredFloorGrid,
  sceneChunkPlayfieldGrid,
} from "@modules/scene/utils/scene-chunk-playfield"
import { useWorldTrail } from "@modules/world"
import { lazy, Suspense, useEffect, useMemo } from "react"

const SceneVoxelBlocks = lazy(() =>
  import("@modules/scene/components/scene-voxel-blocks").then((module) => ({
    default: module.SceneVoxelBlocks,
  }))
)

type SceneWorldFloorProps = Readonly<{
  groundFillColor: string
  gridColor: string
}>

export function SceneWorldFloor({ gridColor }: SceneWorldFloorProps) {
  const session = useSceneWorldSession()
  const { playableTileBounds } = session.getSpawnState()
  const sync = useSceneWorldVoxelSync()
  const authored = useWorldTrail((s) => s.authored)
  const cave = useEnvironmentLevelBiome((s) => s.biome === "caves")
  const showGrid =
    SCENE_CANVAS_LAYOUT.groundGridVisible && gridColor !== "transparent"
  const authoredRevision = authored ? sync.revision : 0
  const lines = useMemo(() => {
    if (!showGrid) return null
    if (authored && authoredRevision >= 0)
      return sceneAuthoredFloorGrid(
        session.volume,
        SCENE_CANVAS_LAYOUT.groundGridElevationMeters
      )
    return sceneChunkPlayfieldGrid(
      playableTileBounds,
      SCENE_CANVAS_LAYOUT.groundGridElevationMeters
    )
  }, [playableTileBounds, showGrid, authored, session, authoredRevision])
  useEffect(() => () => lines?.dispose(), [lines])

  return (
    <Suspense fallback={null}>
      <SceneVoxelBlocks />
      <SceneEnvironmentDecorations />
      <SceneWorldZones />
      <SceneResourcePickups />
      <SceneGroundFeatures />
      <SceneStoryEncounters />
      <SceneExplorationTrail />
      {lines ? (
        <lineSegments geometry={lines} renderOrder={1}>
          <lineBasicMaterial
            color={gridColor}
            linewidth={1}
            transparent={cave}
            opacity={cave ? 0.25 : 1}
            depthWrite={!cave}
          />
        </lineSegments>
      ) : null}
    </Suspense>
  )
}
