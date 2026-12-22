"use client"

import { VOXEL_UNIT } from "@modules/voxel"
import {
  useWorldTrail,
  useWorldZones,
  type WorldZoneDefinition,
} from "@modules/world"

function ZoneBoundary({
  zone,
  active,
}: Readonly<{ zone: WorldZoneDefinition; active: boolean }>) {
  const unit = VOXEL_UNIT.tileSizeMeters
  const { minTileX, maxTileX, minTileZ, maxTileZ } = zone.bounds
  const width = (maxTileX - minTileX + 1) * unit
  const depth = (maxTileZ - minTileZ + 1) * unit
  const cx = ((minTileX + maxTileX + 1) * unit) / 2
  const cz = ((minTileZ + maxTileZ + 1) * unit) / 2
  const line = unit * 0.065
  return (
    <group position={[cx, unit * 0.013, cz]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial
          color={zone.color}
          transparent
          opacity={active ? 0.09 : 0.04}
          depthWrite={false}
        />
      </mesh>
      {[
        { id: "north", x: 0, z: -depth / 2, w: width, d: line },
        { id: "south", x: 0, z: depth / 2, w: width, d: line },
        { id: "east", x: width / 2, z: 0, w: line, d: depth },
        { id: "west", x: -width / 2, z: 0, w: line, d: depth },
      ].map((edge) => (
        <mesh
          key={edge.id}
          position={[edge.x, unit * 0.003, edge.z]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[edge.w, edge.d]} />
          <meshBasicMaterial
            color={zone.color}
            transparent
            opacity={active ? 0.75 : 0.42}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}

/** Visual zones never alter voxel support, collision or player movement. */
export function SceneWorldZones() {
  const definitions = useWorldZones((s) => s.definitions)
  const active = useWorldZones((s) => s.activeId)
  const authored = useWorldTrail((s) => s.authored)
  if (authored) return null
  return (
    <>
      {definitions.map((zone) => (
        <ZoneBoundary key={zone.id} zone={zone} active={active === zone.id} />
      ))}
    </>
  )
}
