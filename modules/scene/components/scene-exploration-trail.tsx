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
    const radius = unit * 0.12
    const segments = 16
    for (const mark of trail) {
      if (
        Math.abs(mark.tileX - tile.tileX) > 24 ||
        Math.abs(mark.tileZ - tile.tileZ) > 24
      )
        continue
      const { x, z } = voxelTileToWorldPosition(mark)
      const y = 0.025 * unit
      for (let segment = 0; segment < segments; segment++) {
        const start = (segment * Math.PI * 2) / segments
        const end = ((segment + 1) * Math.PI * 2) / segments
        positions.push(
          x,
          y,
          z,
          x + Math.cos(end) * radius,
          y,
          z + Math.sin(end) * radius,
          x + Math.cos(start) * radius,
          y,
          z + Math.sin(start) * radius
        )
      }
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
        opacity={0.55}
        depthWrite={false}
      />
    </mesh>
  )
}
