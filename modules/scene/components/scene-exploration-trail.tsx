"use client"

import { usePlayerStore } from "@modules/player"
import { VOXEL_UNIT, voxelTileToWorldPosition } from "@modules/voxel"
import { useWorldTrail } from "@modules/world"
import { BufferAttribute, BufferGeometry } from "@workspace/three"
import { useEffect, useMemo } from "react"

export function SceneExplorationTrail() {
  const trail = useWorldTrail((s) => s.visited)
  const active = useWorldTrail((s) => s.active)
  const tile = usePlayerStore((s) => s.tilePosition)
  const geometry = useMemo(() => {
    if (!active) return null
    const unit = VOXEL_UNIT.tileSizeMeters
    const positions: number[] = []
    const h = unit * 0.32
    for (const mark of trail) {
      if (
        Math.abs(mark.tileX - tile.tileX) > 24 ||
        Math.abs(mark.tileZ - tile.tileZ) > 24
      )
        continue
      const { x, z } = voxelTileToWorldPosition(mark)
      const y = 0.025 * unit
      positions.push(
        x - h,
        y,
        z - h,
        x - h,
        y,
        z + h,
        x + h,
        y,
        z + h,
        x - h,
        y,
        z - h,
        x + h,
        y,
        z + h,
        x + h,
        y,
        z - h
      )
    }
    return new BufferGeometry().setAttribute(
      "position",
      new BufferAttribute(new Float32Array(positions), 3)
    )
  }, [active, trail, tile])
  useEffect(() => () => geometry?.dispose(), [geometry])
  if (!geometry) return null
  return (
    <mesh geometry={geometry} renderOrder={2}>
      <meshBasicMaterial
        color="#e2d6ae"
        transparent
        opacity={0.7}
        depthWrite={false}
      />
    </mesh>
  )
}
