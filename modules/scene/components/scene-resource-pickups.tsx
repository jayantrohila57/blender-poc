"use client"

import {
  type GameplayPickupPlacement,
  useGameplayPickups,
} from "@modules/gameplay"
import { VOXEL_UNIT, voxelTileToWorldPosition } from "@modules/voxel"
import { type Group, useFrame } from "@workspace/three"
import { useRef } from "react"

function PickupShape({
  placement,
}: Readonly<{ placement: GameplayPickupPlacement }>) {
  const size = VOXEL_UNIT.cubeFootprintMeters
  const { color, shape } = placement.item
  if (shape === "cross")
    return (
      <>
        <mesh>
          <boxGeometry args={[size * 0.46, size * 0.16, size * 0.16]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.45}
          />
        </mesh>
        <mesh>
          <boxGeometry args={[size * 0.16, size * 0.46, size * 0.16]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.45}
          />
        </mesh>
        <mesh>
          <boxGeometry args={[size * 0.16, size * 0.16, size * 0.46]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.45}
          />
        </mesh>
      </>
    )
  if (shape === "bolt")
    return (
      <group rotation={[0, 0, -Math.PI / 5]}>
        <mesh position={[size * -0.055, size * 0.12, 0]}>
          <boxGeometry args={[size * 0.19, size * 0.28, size * 0.18]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.5}
          />
        </mesh>
        <mesh position={[size * 0.055, -size * 0.12, 0]}>
          <boxGeometry args={[size * 0.19, size * 0.28, size * 0.18]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.5}
          />
        </mesh>
      </group>
    )
  if (shape === "soul")
    return (
      <group>
        <mesh rotation={[0, Math.PI / 4, 0]}>
          <octahedronGeometry args={[size * 0.23, 0]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.85}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[size * 0.33, size * 0.018, 4, 8]} />
          <meshBasicMaterial color={color} />
        </mesh>
      </group>
    )
  return (
    <mesh rotation={[0, Math.PI / 4, 0]}>
      <octahedronGeometry args={[size * 0.27, 0]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.55}
        roughness={0.34}
      />
    </mesh>
  )
}

function Pickup({
  placement,
}: Readonly<{ placement: GameplayPickupPlacement }>) {
  const { x, z } = voxelTileToWorldPosition(placement.tile)
  const floor = placement.floorTopMeters ?? 0
  const scale = VOXEL_UNIT.cubeFootprintMeters
  const group = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (!group.current) return
    const t = clock.elapsedTime
    group.current.position.y = floor + scale * (0.64 + 0.09 * Math.sin(t * 2.6))
    group.current.rotation.y = t * 0.85
  })
  return (
    <group position={[x, 0, z]}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, floor + scale * 0.035, 0]}
      >
        <ringGeometry args={[scale * 0.23, scale * 0.28, 4]} />
        <meshBasicMaterial
          color={placement.item.color}
          transparent
          opacity={0.6}
        />
      </mesh>
      <group ref={group} position={[0, floor + scale * 0.64, 0]}>
        <PickupShape placement={placement} />
      </group>
    </group>
  )
}

export function SceneResourcePickups() {
  const placements = useGameplayPickups((s) => s.placements)
  const collected = useGameplayPickups((s) => s.collectedIds)
  return (
    <>
      {placements
        .filter((p) => !collected.includes(p.id))
        .map((p) => (
          <Pickup key={p.id} placement={p} />
        ))}
    </>
  )
}
