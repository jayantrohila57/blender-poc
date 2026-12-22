"use client"

import {
  gameplayDeathProgress,
  useGameplayDeathSequence,
} from "@modules/gameplay"
import { VOXEL_UNIT } from "@modules/voxel"
import {
  Color,
  type DataTexture,
  type Group,
  Mesh,
  type MeshBasicMaterial,
  type MeshLambertMaterial,
  useFrame,
} from "@workspace/three"
import { useMemo, useRef } from "react"

const SCAN_START = 0.23
const SCAN_END = 0.82
const LINES = Array.from({ length: 4 }, (_, index) => ({
  id: index,
  offset: index / 3 - 0.5,
}))

/** Inverse summoning: a heated scan plane erases the cube from top to bottom. */
export function ScenePlayerDeath({
  color,
  texture,
}: Readonly<{ color: string; texture: DataTexture }>) {
  const root = useRef<Group>(null)
  const solid = useRef<Mesh>(null)
  const solidMaterial = useRef<MeshLambertMaterial>(null)
  const scanner = useRef<Group>(null)
  const unit = VOXEL_UNIT.cubeFootprintMeters
  const span = unit * 1.24
  const base = useMemo(() => new Color(color), [color])
  const red = useMemo(() => new Color("#e56856"), [])
  useFrame(() => {
    const active = useGameplayDeathSequence.getState().active
    const group = root.current
    const cube = solid.current
    const laser = scanner.current
    const material = solidMaterial.current
    if (!group || !cube || !laser || !material) return
    const t = gameplayDeathProgress()
    group.visible = !!active && !active.reducedMotion && t < 1
    if (!active || !group.visible) return
    group.position.set(active.position.x, active.position.y, active.position.z)
    const scan = Math.max(
      0,
      Math.min(1, (t - SCAN_START) / (SCAN_END - SCAN_START))
    )
    const remaining = 1 - scan
    const charge = Math.min(1, t / SCAN_START)
    const fade = Math.max(0, (t - SCAN_END) / (1 - SCAN_END))
    cube.visible = remaining > 0.002
    cube.scale.set(1, Math.max(0.002, remaining), 1)
    cube.position.y = unit * (-0.5 + remaining / 2)
    material.color.copy(base).lerp(red, 0.8 * Math.sin((charge * Math.PI) / 2))
    material.emissive.copy(red)
    material.emissiveIntensity = 0.32 * charge
    laser.position.y = unit * (-0.5 + remaining + 0.015)
    const brightness =
      t < SCAN_START
        ? 0.35 + 0.65 * Math.sin((charge * Math.PI) / 2)
        : (1 - fade) ** 1.4
    laser.scale.setScalar(1 - fade * 0.1)
    laser.traverse((node) => {
      if (!(node instanceof Mesh) || Array.isArray(node.material)) return
      const surface = node.material as MeshBasicMaterial
      surface.opacity =
        brightness *
        (node.name === "death-laser-fill"
          ? 0.22
          : node.name === "death-laser-halo"
            ? 0.28
            : 0.95)
    })
  })
  return (
    <group ref={root} visible={false}>
      <mesh ref={solid} renderOrder={2}>
        <boxGeometry args={[unit, unit, unit]} />
        <meshLambertMaterial ref={solidMaterial} color={color} map={texture} />
      </mesh>
      <group ref={scanner}>
        <mesh
          name="death-laser-fill"
          rotation={[-Math.PI / 2, 0, 0]}
          renderOrder={3}
        >
          <planeGeometry args={[span, span]} />
          <meshBasicMaterial
            color="#fc7160"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
        {LINES.map((line) => (
          <group key={line.id}>
            <DeathScanLine
              span={span}
              width={unit * 0.035}
              x={line.offset * span}
              z={0}
              alongZ
            />
            <DeathScanLine
              span={span}
              width={unit * 0.035}
              x={0}
              z={line.offset * span}
              alongZ={false}
            />
          </group>
        ))}
      </group>
    </group>
  )
}

function DeathScanLine({
  span,
  width,
  x,
  z,
  alongZ,
}: Readonly<{
  span: number
  width: number
  x: number
  z: number
  alongZ: boolean
}>) {
  return (
    <group position={[x, 0.002, z]}>
      <mesh
        name="death-laser-halo"
        renderOrder={4}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={alongZ ? [width * 3, span] : [span, width * 3]} />
        <meshBasicMaterial
          color="#ff4b35"
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>
      <mesh
        renderOrder={5}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.001, 0]}
      >
        <planeGeometry args={alongZ ? [width, span] : [span, width]} />
        <meshBasicMaterial
          color="#ffd7be"
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
