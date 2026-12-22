"use client"

import { playerAcquireInputBlock, usePlayerStore } from "@modules/player"
import { VOXEL_UNIT } from "@modules/voxel"
import {
  type DataTexture,
  type Group,
  Mesh,
  type MeshBasicMaterial,
  useFrame,
} from "@workspace/three"
import { type RefObject, useLayoutEffect, useRef } from "react"

const SCAN_DURATION_SECONDS = 1.35
const ACTIVATION_DURATION_SECONDS = 0.9
const COMPLETION_DURATION_SECONDS = 0.9
const TOTAL_DURATION_SECONDS =
  ACTIVATION_DURATION_SECONDS +
  SCAN_DURATION_SECONDS +
  COMPLETION_DURATION_SECONDS
const GRID_SIZE = 3
const squares = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => ({
  id: `scan-cell-${index}`,
  x: (index % GRID_SIZE) - 1,
  z: Math.floor(index / GRID_SIZE) - 1,
}))

/** A single heightless 3×3 full-tile laser grid scans the three vertical levels.
 * Material builds below the rising plane, which pulses at full size before and after scanning. */
export function ScenePlayerSummon({
  visible,
  playerMesh,
  color,
  texture,
}: Readonly<{
  visible: boolean
  playerMesh: RefObject<Mesh | null>
  color: string
  texture: DataTexture
}>) {
  const root = useRef<Group>(null)
  const scan = useRef<Group>(null)
  const laserGrid = useRef<Group>(null)
  const preview = useRef<Mesh>(null)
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
    if (scan.current) {
      scan.current.position.y = -unit * 0.484
      scan.current.scale.setScalar(1)
      setLaserBrightness(laserGrid.current, 0)
    }
    if (preview.current) {
      preview.current.visible = false
      preview.current.scale.set(1, 0.001, 1)
      preview.current.position.y = -unit / 2
    }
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
      TOTAL_DURATION_SECONDS,
      elapsed.current + Math.min(delta, 0.1)
    )
    const scanElapsed = elapsed.current - ACTIVATION_DURATION_SECONDS
    if (scanElapsed < 0) {
      // Three pronounced activation flashes while the scanner is still on the pad.
      const brightness = scanPulse(
        elapsed.current / ACTIVATION_DURATION_SECONDS
      )
      setLaserBrightness(laserGrid.current, brightness)
      updateScanFlicker(materials.current, elapsed.current, 0, 0.5, brightness)
      return
    }
    const t = Math.min(1, scanElapsed / SCAN_DURATION_SECONDS)
    if (t < 1) {
      // Three equal-height stages; the solid grows immediately below the scan.
      const stage = Math.min(2, Math.floor(t * 3))
      const within = Math.min(1, t * 3 - stage)
      const lift = (stage + within * within * (3 - 2 * within)) / 3
      updateMaterialization(scan.current, preview.current, unit, lift)
      setLaserBrightness(laserGrid.current, 1)
      updateScanFlicker(materials.current, elapsed.current, stage, within)
      return
    }
    // The solid is ready. Hold the full laser face at its top and flash three times.
    if (preview.current) preview.current.visible = false
    if (playerMesh.current) playerMesh.current.visible = true
    releaseInput.current?.()
    releaseInput.current = null
    const completion = Math.min(
      1,
      (scanElapsed - SCAN_DURATION_SECONDS) / COMPLETION_DURATION_SECONDS
    )
    const brightness =
      scanPulse(completion) * (1 - Math.max(0, (completion - 0.85) / 0.15))
    scan.current.position.y = unit * 0.516
    setLaserBrightness(laserGrid.current, brightness)
    updateScanFlicker(materials.current, elapsed.current, 2, 1, brightness)
    if (completion >= 1) root.current.visible = false
  })

  return (
    <group ref={root} visible={false}>
      <mesh ref={preview} visible={false} renderOrder={2}>
        <boxGeometry args={[unit, unit, unit]} />
        <meshLambertMaterial color={color} map={texture} />
      </mesh>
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
        <group ref={laserGrid}>
          <ScanLaserGrid cell={cell} />
        </group>
      </group>
    </group>
  )
}

function updateScanFlicker(
  materials: readonly MeshBasicMaterial[],
  elapsed: number,
  stage: number,
  within: number,
  opacityScale = 1
) {
  for (let i = 0; i < materials.length; i++) {
    const material = materials[i]
    if (!material) continue
    const pulse = Math.sin(elapsed * 52 + i * 1.71 + stage * 1.1)
    material.opacity =
      opacityScale *
      (pulse > 0.38 ? 0.07 : 0.24) *
      (0.65 + 0.35 * Math.sin(Math.PI * within))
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
      <mesh name="laser-halo" rotation={[-Math.PI / 2, 0, 0]} renderOrder={5}>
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
        name="laser-core"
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

function updateMaterialization(
  scan: Group,
  preview: Mesh | null,
  unit: number,
  lift: number
) {
  scan.position.y = unit * (-0.5 + lift + 0.016)
  if (!preview) return
  preview.visible = lift > 0.001
  preview.scale.set(1, Math.max(0.001, lift), 1)
  preview.position.y = unit * (-0.5 + lift / 2)
}

/** Exactly three smooth brightness peaks, with darkness at the phase endpoints. */
function scanPulse(progress: number) {
  return 0.06 + 0.94 * Math.sin(Math.PI * 3 * progress) ** 2
}

function setLaserBrightness(group: Group | null, brightness: number) {
  group?.traverse((node) => {
    if (!(node instanceof Mesh) || Array.isArray(node.material)) return
    node.material.opacity =
      (node.name === "laser-core" ? 0.95 : 0.18) * brightness
  })
}
