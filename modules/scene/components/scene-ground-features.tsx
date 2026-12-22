"use client"

import {
  useGameplayGroundFeatures,
  useGameplayRuntime,
} from "@modules/gameplay"
import { VOXEL_UNIT, voxelTileToWorldPosition } from "@modules/voxel"
import { type Group, useFrame } from "@workspace/three"
import { useRef } from "react"

const CORNERS = [-1, 1].flatMap((x) =>
  [-1, 1].map((z) => ({ x, z, id: `${x}:${z}` }))
)

/** A flat, traversable anchor plate: no raised obstruction or extra collider. */
function CheckpointPlate({
  color,
  active,
}: Readonly<{ color: string; active: boolean }>) {
  const unit = VOXEL_UNIT.tileSizeMeters
  const beacon = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (beacon.current)
      beacon.current.scale.setScalar(
        active ? 1 + Math.sin(clock.elapsedTime * 2) * 0.06 : 1
      )
  })
  return (
    <>
      <mesh position={[0, 0.018, 0]}>
        <boxGeometry args={[unit * 0.98, 0.025, unit * 0.98]} />
        <meshLambertMaterial color="#202a31" />
      </mesh>
      <mesh position={[0, 0.037, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[unit * 0.53, unit * 0.65, 4]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={active ? 0.9 : 0.4}
        />
      </mesh>
      <group ref={beacon} position={[0, 0.047, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
          <ringGeometry args={[unit * 0.17, unit * 0.27, 4]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={active ? 0.98 : 0.5}
          />
        </mesh>
        <mesh
          rotation={[-Math.PI / 2, 0, Math.PI / 4]}
          position={[0, 0.002, 0]}
        >
          <planeGeometry args={[unit * 0.17, unit * 0.17]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={active ? 0.8 : 0.14}
          />
        </mesh>
      </group>
      {CORNERS.map((corner) => (
        <group
          key={corner.id}
          position={[corner.x * unit * 0.38, 0.046, corner.z * unit * 0.38]}
        >
          <mesh position={[-corner.x * unit * 0.06, 0, 0]}>
            <boxGeometry args={[unit * 0.18, 0.018, unit * 0.035]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={active ? 1 : 0.52}
            />
          </mesh>
          <mesh position={[0, 0, -corner.z * unit * 0.06]}>
            <boxGeometry args={[unit * 0.035, 0.018, unit * 0.18]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={active ? 1 : 0.52}
            />
          </mesh>
        </group>
      ))}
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
  return (
    <>
      {features.map((feature) => {
        const { x, z } = voxelTileToWorldPosition(feature.tile)
        const active =
          checkpoint?.tileX === feature.tile.tileX &&
          checkpoint.tileZ === feature.tile.tileZ
        return (
          <group key={feature.id} position={[x, 0, z]}>
            {feature.kind === "checkpoint" ? (
              <CheckpointPlate color={feature.color} active={active} />
            ) : (
              <HazardPlate color={feature.color} />
            )}
          </group>
        )
      })}
    </>
  )
}
