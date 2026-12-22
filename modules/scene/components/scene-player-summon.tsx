"use client"

import { playerAcquireInputBlock, usePlayerStore } from "@modules/player"
import { VOXEL_UNIT } from "@modules/voxel"
import {
  type Group,
  type Mesh,
  type MeshBasicMaterial,
  useFrame,
} from "@workspace/three"
import { type RefObject, useLayoutEffect, useRef } from "react"

const SCAN_DURATION_SECONDS = 1.35
const GRID_SIZE = 3
const squares = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => ({
  id: `scan-cell-${index}`,
  x: (index % GRID_SIZE) - 1,
  z: Math.floor(index / GRID_SIZE) - 1,
}))

/** A single heightless 3×3 full-tile laser grid scans the three vertical levels.
 * The solid mesh appears only after the scan completes; collision never changes. */
export function ScenePlayerSummon({
  visible,
  playerMesh,
}: Readonly<{
  visible: boolean
  playerMesh: RefObject<Mesh | null>
}>) {
  const root = useRef<Group>(null)
  const scan = useRef<Group>(null)
  const materials = useRef<MeshBasicMaterial[]>([])
  const elapsed = useRef(SCAN_DURATION_SECONDS)
  const releaseInput = useRef<(() => void) | null>(null)
  const unit = VOXEL_UNIT.cubeFootprintMeters
  const cell = VOXEL_UNIT.tileSizeMeters

  useLayoutEffect(() => {
    const body = playerMesh.current
    if (!root.current || !body) return
    if (
      !visible ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      root.current.visible = false
      body.visible = visible
      return
    }
    const { position } = usePlayerStore.getState()
    root.current.position.set(position.x, position.y, position.z)
    root.current.visible = true
    body.visible = false
    elapsed.current = 0
    if (scan.current) scan.current.position.y = -unit * 0.48
    releaseInput.current = playerAcquireInputBlock()
    return () => {
      releaseInput.current?.()
      releaseInput.current = null
      if (root.current) root.current.visible = false
      if (playerMesh.current) playerMesh.current.visible = visible
    }
  }, [visible, playerMesh])

  useFrame((_, delta) => {
    if (!root.current?.visible || !scan.current) return
    elapsed.current = Math.min(
      SCAN_DURATION_SECONDS,
      elapsed.current + Math.min(delta, 0.1)
    )
    const t = elapsed.current / SCAN_DURATION_SECONDS
    // Three equal-height scanning stages, one continuous rising face.
    const stage = Math.min(2, Math.floor(t * 3))
    const within = Math.min(1, t * 3 - stage)
    const lift = (stage + within * within * (3 - 2 * within)) / 3
    scan.current.position.y = unit * (-0.48 + 0.96 * lift)
    updateScanFlicker(materials.current, elapsed.current, stage, within)
    if (t >= 1) {
      root.current.visible = false
      if (playerMesh.current) playerMesh.current.visible = true
      releaseInput.current?.()
      releaseInput.current = null
    }
  })
  return (
    <group ref={root} visible={false}>
      <group ref={scan}>
        {squares.map((square, index) => (
          <mesh
            key={square.id}
            position={[square.x * cell, 0, square.z * cell]}
            rotation={[-Math.PI / 2, 0, 0]}
            renderOrder={4}
          >
            <planeGeometry args={[cell * 0.98, cell * 0.98]} />
            <meshBasicMaterial
              color="#8beaff"
              transparent
              opacity={0.2}
              depthWrite={false}
              ref={(material) => {
                if (material) materials.current[index] = material
              }}
            />
          </mesh>
        ))}
        <ScanLaserGrid cell={cell} />
      </group>
    </group>
  )
}

function updateScanFlicker(
  materials: readonly MeshBasicMaterial[],
  elapsed: number,
  stage: number,
  within: number
) {
  for (let i = 0; i < materials.length; i++) {
    const material = materials[i]
    if (!material) continue
    const pulse = Math.sin(elapsed * 52 + i * 1.71 + stage * 1.1)
    material.opacity =
      (pulse > 0.38 ? 0.07 : 0.24) * (0.65 + 0.35 * Math.sin(Math.PI * within))
  }
}

const boundaries = Array.from({ length: GRID_SIZE + 1 }, (_, index) => ({
  id: `laser-line-${index}`,
  offset: index - GRID_SIZE / 2,
  outer: index === 0 || index === GRID_SIZE,
}))

/** Bright lines and a wider translucent halo remain on the single flat scan plane. */
function ScanLaserGrid({ cell }: Readonly<{ cell: number }>) {
  const span = cell * GRID_SIZE
  return (
    <>
      {boundaries.map((line) => (
        <group key={line.id}>
          <LaserLine
            length={span}
            width={cell * (line.outer ? 0.035 : 0.018)}
            x={line.offset * cell}
            z={0}
            alongZ
          />
          <LaserLine
            length={span}
            width={cell * (line.outer ? 0.035 : 0.018)}
            x={0}
            z={line.offset * cell}
            alongZ={false}
          />
        </group>
      ))}
    </>
  )
}

function LaserLine({
  length,
  width,
  x,
  z,
  alongZ,
}: Readonly<{
  length: number
  width: number
  x: number
  z: number
  alongZ: boolean
}>) {
  return (
    <group position={[x, 0.002, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={5}>
        <planeGeometry
          args={alongZ ? [width * 3, length] : [length, width * 3]}
        />
        <meshBasicMaterial
          color="#54d9ff"
          transparent
          opacity={0.18}
          depthWrite={false}
        />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.001, 0]}
        renderOrder={6}
      >
        <planeGeometry args={alongZ ? [width, length] : [length, width]} />
        <meshBasicMaterial
          color="#c5f8ff"
          transparent
          opacity={0.95}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
