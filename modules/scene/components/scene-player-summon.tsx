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

const SCAN_DURATION_SECONDS = 1.08
const GRID_SIZE = 3
const squares = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => ({
  id: `scan-cell-${index}`,
  x: (index % GRID_SIZE) - 1,
  z: Math.floor(index / GRID_SIZE) - 1,
}))

/** A single heightless 3×3 laser face scans the three vertical levels.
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
  const cell = unit / GRID_SIZE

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
            <planeGeometry args={[cell * 0.92, cell * 0.92]} />
            <meshBasicMaterial
              color="#c8f1eb"
              transparent
              opacity={0.8}
              depthWrite={false}
              ref={(material) => {
                if (material) materials.current[index] = material
              }}
            />
          </mesh>
        ))}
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
      (pulse > 0.38 ? 0.28 : 0.85) * (0.65 + 0.35 * Math.sin(Math.PI * within))
  }
}
