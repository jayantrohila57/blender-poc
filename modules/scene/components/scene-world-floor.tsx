"use client"

import { SceneExplorationTrail } from "@modules/scene/components/scene-exploration-trail"
import { SceneGroundFeatures } from "@modules/scene/components/scene-ground-features"
import { SceneResourcePickups } from "@modules/scene/components/scene-resource-pickups"
import { SceneStoryEncounters } from "@modules/scene/components/scene-story-encounters"
import { useSceneWorldSession } from "@modules/scene/components/scene-world-rig"
import { SceneWorldZones } from "@modules/scene/components/scene-world-zones"
import { SCENE_CANVAS_LAYOUT } from "@modules/scene/scene.constants"
import { sceneChunkPlayfieldGrid } from "@modules/scene/utils/scene-chunk-playfield"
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
  const { playableTileBounds } = useSceneWorldSession().getSpawnState()
  const showGrid =
    SCENE_CANVAS_LAYOUT.groundGridVisible && gridColor !== "transparent"
  const lines = useMemo(() => {
    if (!showGrid) return null
    return sceneChunkPlayfieldGrid(
      playableTileBounds,
      SCENE_CANVAS_LAYOUT.groundGridElevationMeters
    )
  }, [playableTileBounds, showGrid])
  useEffect(() => () => lines?.dispose(), [lines])

  return (
    <Suspense fallback={null}>
      <SceneVoxelBlocks />
      <SceneWorldZones />
      <SceneResourcePickups />
      <SceneGroundFeatures />
      <SceneStoryEncounters />
      <SceneExplorationTrail />
      {lines ? (
        <lineSegments geometry={lines} renderOrder={1}>
          <lineBasicMaterial color={gridColor} linewidth={1} />
        </lineSegments>
      ) : null}
    </Suspense>
  )
}
