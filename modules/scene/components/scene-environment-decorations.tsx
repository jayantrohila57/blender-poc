"use client"

import {
  ENVIRONMENT_DECORATION_REGISTRY,
  type EnvironmentDecorationPlacement,
  useEnvironmentLevelBiome,
} from "@modules/environment"
import {
  gameplayGroundFeatureTiles,
  useGameplayEncounters,
  useGameplayGroundFeatures,
  useGameplayPickups,
} from "@modules/gameplay"
import { usePlayerStore } from "@modules/player"
import { useSceneWorldSession } from "@modules/scene/components/scene-world-rig"
import { useSceneWorldVoxelSync } from "@modules/scene/components/scene-world-voxel-sync-provider"
import {
  VOXEL_BLOCK,
  VOXEL_CHUNK_SIZE,
  VOXEL_UNIT,
  voxelTileToWorldPosition,
} from "@modules/voxel"
import type { WorldVoxelVolume } from "@modules/world"
import { Color, type InstancedMesh, Matrix4 } from "@workspace/three"
import { useLayoutEffect, useMemo, useRef } from "react"

type Instance = Readonly<{
  position: readonly [number, number, number]
  size: readonly [number, number, number]
  color: string
}>
function PropBatch({
  parts,
  glow,
}: Readonly<{ parts: readonly Instance[]; glow: boolean }>) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const matrix = new Matrix4(),
      color = new Color()
    parts.forEach((part, i) => {
      matrix.makeScale(...part.size)
      matrix.setPosition(...part.position)
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, color.set(part.color))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [parts])
  if (!parts.length) return null
  return (
    <instancedMesh
      key={parts.length}
      args={[undefined, undefined, parts.length]}
      ref={ref}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshLambertMaterial
        color="#ffffff"
        emissive={glow ? "#427d92" : "#000000"}
        emissiveIntensity={glow ? 0.35 : 0}
      />
    </instancedMesh>
  )
}

function visibleProp(
  placement: EnvironmentDecorationPlacement,
  cx: number,
  cz: number,
  volume: WorldVoxelVolume
) {
  const { tile } = placement
  return (
    Math.abs(Math.floor(tile.tileX / VOXEL_CHUNK_SIZE) - cx) <= 1 &&
    Math.abs(Math.floor(tile.tileZ / VOXEL_CHUNK_SIZE) - cz) <= 1 &&
    volume.getSolidTops(tile.tileX, tile.tileZ).includes(0) &&
    volume.getBlockId({ cellX: tile.tileX, cellY: 0, cellZ: tile.tileZ }) ===
      VOXEL_BLOCK.AIR
  )
}
function appendProp(
  placement: EnvironmentDecorationPlacement,
  normal: Instance[],
  glowing: Instance[]
) {
  const p = voxelTileToWorldPosition(placement.tile)
  const scale = (placement.scale ?? 1) * VOXEL_UNIT.tileSizeMeters
  for (const part of ENVIRONMENT_DECORATION_REGISTRY[placement.kind]) {
    const instance: Instance = {
      position: [
        p.x + part.offset[0] * scale,
        part.offset[1] * scale,
        p.z + part.offset[2] * scale,
      ],
      size: [part.size[0] * scale, part.size[1] * scale, part.size[2] * scale],
      color: part.color,
    }
    if ("glow" in part && part.glow) glowing.push(instance)
    else normal.push(instance)
  }
}
/** Two local instanced draw calls regardless of the number of authored props. */
export function SceneEnvironmentDecorations() {
  const placements = useEnvironmentLevelBiome((s) => s.decorations)
  const features = useGameplayGroundFeatures((s) => s.features)
  const pickups = useGameplayPickups((s) => s.placements)
  const encounters = useGameplayEncounters((s) => s.entries)
  const cx = usePlayerStore((s) =>
    Math.floor(s.tilePosition.tileX / VOXEL_CHUNK_SIZE)
  )
  const cz = usePlayerStore((s) =>
    Math.floor(s.tilePosition.tileZ / VOXEL_CHUNK_SIZE)
  )
  const session = useSceneWorldSession()
  const { revision } = useSceneWorldVoxelSync()
  const batches = useMemo(() => {
    const normal: Instance[] = [],
      glowing: Instance[] = []
    if (revision < 0) return { normal, glowing }
    const occupied = [
      ...features.flatMap(gameplayGroundFeatureTiles),
      ...pickups.map((p) => p.tile),
      ...encounters.map((e) => e.tile),
    ]
    const seen = new Set(occupied.map((tile) => `${tile.tileX},${tile.tileZ}`))
    for (const placement of placements) {
      const { tile } = placement
      const key = `${tile.tileX},${tile.tileZ}`
      if (seen.has(key) || !visibleProp(placement, cx, cz, session.volume))
        continue
      seen.add(key)
      appendProp(placement, normal, glowing)
    }
    return { normal, glowing }
  }, [placements, cx, cz, session, revision, features, pickups, encounters])
  return (
    <>
      <PropBatch parts={batches.normal} glow={false} />
      <PropBatch parts={batches.glowing} glow />
    </>
  )
}
