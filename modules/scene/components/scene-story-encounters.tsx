"use client"

import { useGameplayEncounters } from "@modules/gameplay"
import { VOXEL_UNIT, voxelTileToWorldPosition } from "@modules/voxel"

export function SceneStoryEncounters() {
  const entries = useGameplayEncounters((s) => s.entries)
  const unit = VOXEL_UNIT.cubeFootprintMeters
  return (
    <>
      {entries.map((entry) => {
        const { x, z } = voxelTileToWorldPosition(entry.tile)
        return (
          <group key={entry.id} position={[x, 0, z]}>
            <mesh position={[0, unit * 1.4, 0]} rotation={[0, Math.PI / 4, 0]}>
              <boxGeometry args={[unit * 0.9, unit * 0.9, unit * 0.9]} />
              <meshLambertMaterial
                color={entry.color}
                emissive={entry.color}
                emissiveIntensity={0.35}
              />
            </mesh>
            <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[unit * 0.65, unit * 0.72, 4]} />
              <meshBasicMaterial
                color={entry.color}
                transparent
                opacity={0.8}
              />
            </mesh>
          </group>
        )
      })}
    </>
  )
}
