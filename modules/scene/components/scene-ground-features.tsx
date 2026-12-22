"use client"

import {
  gameplayGroundFeatureTiles,
  useGameplayGroundFeatures,
  useGameplayRuntime,
} from "@modules/gameplay"
import { useSceneWorldSession } from "@modules/scene/components/scene-world-rig"
import { useSceneWorldVoxelSync } from "@modules/scene/components/scene-world-voxel-sync-provider"
import {
  VOXEL_BLOCK,
  VOXEL_UNIT,
  type VoxelTileCoord,
  voxelTileToWorldPosition,
} from "@modules/voxel"
import { type Group, useFrame } from "@workspace/three"
import { useRef } from "react"

/** Flush square water cells, visually distinct from dangerous deep water. */
function SaveSpring({
  color,
  active,
  tiles,
  center,
}: Readonly<{
  color: string
  active: boolean
  tiles: readonly VoxelTileCoord[]
  center: VoxelTileCoord
}>) {
  const unit = VOXEL_UNIT.tileSizeMeters
  const glint = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (active && glint.current)
      glint.current.position.x = Math.sin(clock.elapsedTime * 1.8) * unit * 0.15
  })
  return (
    <>
      {tiles.map((tile) => {
        const x = (tile.tileX - center.tileX) * unit,
          z = (tile.tileZ - center.tileZ) * unit
        return (
          <group key={`${tile.tileX},${tile.tileZ}`} position={[x, 0, z]}>
            <mesh position={[0, 0.012, 0]}>
              <boxGeometry args={[unit * 0.995, 0.024, unit * 0.995]} />
              <meshStandardMaterial
                color={active ? "#428eae" : "#306b85"}
                emissive="#174c64"
                emissiveIntensity={active ? 0.45 : 0.18}
                roughness={0.22}
              />
            </mesh>
            <mesh position={[0, 0.027, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[unit * 0.87, unit * 0.87]} />
              <meshBasicMaterial
                color="#b4e5ee"
                transparent
                opacity={0.08}
                depthWrite={false}
              />
            </mesh>
          </group>
        )
      })}
      <group ref={glint} position={[0, 0.039, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[unit * 0.5, unit * 0.055]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={active ? 0.9 : 0.32}
            depthWrite={false}
          />
        </mesh>
      </group>
    </>
  )
}

function HazardPlate({ color }: Readonly<{ color: string }>) {
  const unit = VOXEL_UNIT.tileSizeMeters
  return (
    <>
      <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[unit * 0.94, unit * 0.94]} />
        <meshBasicMaterial
          color="#4b2928"
          transparent
          opacity={0.84}
          depthWrite={false}
        />
      </mesh>
      {[-1, 0, 1].map((line) => (
        <mesh
          key={line}
          position={[line * unit * 0.22, 0.026, 0]}
          rotation={[-Math.PI / 2, 0, -Math.PI / 4]}
        >
          <planeGeometry args={[unit * 0.07, unit * 0.56]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.9}
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  )
}

export function SceneGroundFeatures() {
  const features = useGameplayGroundFeatures((s) => s.features)
  const checkpoint = useGameplayRuntime((s) => s.checkpointTile)
  const { volume } = useSceneWorldSession()
  useSceneWorldVoxelSync()
  return (
    <>
      {features.map((feature) => {
        const tiles = gameplayGroundFeatureTiles(feature).filter(
          (tile) =>
            volume.getSolidTops(tile.tileX, tile.tileZ).includes(0) &&
            volume.getBlockId({
              cellX: tile.tileX,
              cellY: 0,
              cellZ: tile.tileZ,
            }) === VOXEL_BLOCK.AIR
        )
        if (!tiles.length) return null
        const { x, z } = voxelTileToWorldPosition(feature.tile)
        const active =
          checkpoint?.tileX === feature.tile.tileX &&
          checkpoint.tileZ === feature.tile.tileZ
        return (
          <group key={feature.id} position={[x, 0, z]}>
            {feature.kind === "checkpoint" ? (
              <SaveSpring
                color={feature.color}
                active={active}
                tiles={tiles}
                center={feature.tile}
              />
            ) : (
              <HazardPlate color={feature.color} />
            )}
          </group>
        )
      })}
    </>
  )
}
