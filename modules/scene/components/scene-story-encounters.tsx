"use client"

import {
  type GameplayEncounter,
  useGameplayEncounters,
} from "@modules/gameplay"
import { VOXEL_UNIT, voxelTileToWorldPosition } from "@modules/voxel"
import { type Group, useFrame } from "@workspace/three"
import { useEffect, useRef } from "react"

const FRAME_EDGES = [-1, 1].flatMap((a) =>
  [-1, 1].flatMap(
    (b) =>
      [
        { id: `x:${a}:${b}`, axis: "x", x: 0, y: a, z: b },
        { id: `y:${a}:${b}`, axis: "y", x: a, y: 0, z: b },
        { id: `z:${a}:${b}`, axis: "z", x: a, y: b, z: 0 },
      ] as const
  )
)
const CORNERS = [-1, 1].flatMap((x) =>
  [-1, 1].flatMap((y) =>
    [-1, 1].map((z) => ({ x, y, z, id: `${x}:${y}:${z}` }))
  )
)

/** Distinct from the player: a hovering ivory core inside a sacred framed cube. */
function GodCube({ entry }: Readonly<{ entry: GameplayEncounter }>) {
  const unit = VOXEL_UNIT.cubeFootprintMeters
  const { x, z } = voxelTileToWorldPosition(entry.tile)
  const hover = useRef<Group>(null)
  const reduced = useRef(false)
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => {
      reduced.current = media.matches
    }
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])
  const half = unit * 0.68
  const rail = unit * 0.035
  useFrame(({ clock }) => {
    if (!hover.current) return
    const t = reduced.current ? 0 : clock.elapsedTime
    hover.current.position.y = unit * (1.65 + 0.13 * Math.sin(t * 1.5))
    hover.current.rotation.y = 0.14 * Math.sin(t * 0.6)
  })
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.024, 0]}>
        <boxGeometry args={[unit * 1.7, 0.035, unit * 1.7]} />
        <meshLambertMaterial color="#292922" />
      </mesh>
      <mesh position={[0, 0.047, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
        <ringGeometry args={[unit * 0.71, unit * 0.82, 4]} />
        <meshBasicMaterial color={entry.color} transparent opacity={0.66} />
      </mesh>
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[unit * 0.4, unit * 0.45, 32]} />
        <meshBasicMaterial color={entry.color} transparent opacity={0.45} />
      </mesh>
      <group ref={hover} position={[0, unit * 1.65, 0]}>
        <mesh>
          <boxGeometry args={[unit * 0.93, unit * 0.93, unit * 0.93]} />
          <meshLambertMaterial
            color="#e7dfc9"
            emissive={entry.color}
            emissiveIntensity={0.16}
          />
        </mesh>
        {FRAME_EDGES.map((edge) => (
          <mesh
            key={edge.id}
            position={[edge.x * half, edge.y * half, edge.z * half]}
          >
            <boxGeometry
              args={[
                edge.axis === "x" ? half * 2 : rail,
                edge.axis === "y" ? half * 2 : rail,
                edge.axis === "z" ? half * 2 : rail,
              ]}
            />
            <meshBasicMaterial color={entry.color} transparent opacity={0.86} />
          </mesh>
        ))}
        {CORNERS.map((corner) => (
          <mesh
            key={corner.id}
            position={[corner.x * half, corner.y * half, corner.z * half]}
          >
            <boxGeometry args={[unit * 0.11, unit * 0.11, unit * 0.11]} />
            <meshLambertMaterial
              color={entry.color}
              emissive={entry.color}
              emissiveIntensity={0.25}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function SceneStoryEncounters() {
  const entries = useGameplayEncounters((s) => s.entries)
  return (
    <>
      {entries.map((entry) => (
        <GodCube key={entry.id} entry={entry} />
      ))}
    </>
  )
}
