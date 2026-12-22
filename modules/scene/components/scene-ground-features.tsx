"use client"

import {
  useGameplayGroundFeatures,
  useGameplayRuntime,
} from "@modules/gameplay"
import { VOXEL_UNIT, voxelTileToWorldPosition } from "@modules/voxel"

export function SceneGroundFeatures() {
  const features = useGameplayGroundFeatures((s) => s.features)
  const checkpoint = useGameplayRuntime((s) => s.checkpointTile)
  const unit = VOXEL_UNIT.tileSizeMeters
  return (
    <>
      {features.map((feature) => {
        const { x, z } = voxelTileToWorldPosition(feature.tile)
        const active =
          checkpoint?.tileX === feature.tile.tileX &&
          checkpoint.tileZ === feature.tile.tileZ
        return (
          <group key={feature.id} position={[x, 0.035, z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[unit * 0.83, unit * 0.83]} />
              <meshBasicMaterial
                color={feature.color}
                transparent
                opacity={active ? 0.7 : 0.29}
                depthWrite={false}
              />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
              <ringGeometry args={[unit * 0.34, unit * 0.43, 4]} />
              <meshBasicMaterial
                color={feature.color}
                transparent
                opacity={0.9}
                depthWrite={false}
              />
            </mesh>
          </group>
        )
      })}
    </>
  )
}
