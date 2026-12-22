import { VOXEL_BLOCK, type VoxelBlockId } from "@modules/voxel"
import type { WorldPlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export type WorldAuthoredRect = WorldPlayableTileBounds &
  Readonly<{ bevel?: number }>
export type WorldAuthoredGate = Readonly<{
  bounds: WorldAuthoredRect
  height: number
  block: VoxelBlockId
  requiredFlag: string
}>
type NaturalPocket = Readonly<{
  x: number
  z: number
  rx: number
  rz: number
  roughness?: number
}>
type NaturalTunnel = Readonly<{
  points: readonly Readonly<{ x: number; z: number }>[]
  radius: number
}>
type NaturalRock = Readonly<{
  x: number
  z: number
  radius: number
  height: number
  block?: VoxelBlockId
}>
export type WorldAuthoredGroundLayout = Readonly<{
  rooms: readonly WorldAuthoredRect[]
  passages: readonly WorldAuthoredRect[]
  pockets?: readonly NaturalPocket[]
  tunnels?: readonly NaturalTunnel[]
  rocks?: readonly NaturalRock[]
  surfaces?: readonly (NaturalPocket & { block: VoxelBlockId })[]
  pools?: readonly (NaturalPocket & { depth: number; block: VoxelBlockId })[]
  naturalWalls?: boolean
  /** Physical safety bed beneath non-walkable cavern rock; no bottomless columns. */
  foundation?: Readonly<{
    bounds: WorldPlayableTileBounds
    depth: number
    block: VoxelBlockId
  }>
  pillars?: readonly WorldAuthoredRect[]
  gaps?: readonly (WorldAuthoredRect & { depth: number })[]
  wallBlock: VoxelBlockId
  wallHeight: number
  gate?: WorldAuthoredGate
}>

function cells(rect: WorldAuthoredRect, fn: (x: number, z: number) => void) {
  for (let x = rect.minTileX; x <= rect.maxTileX; x++)
    for (let z = rect.minTileZ; z <= rect.maxTileZ; z++) {
      const dx = Math.min(x - rect.minTileX, rect.maxTileX - x)
      const dz = Math.min(z - rect.minTileZ, rect.maxTileZ - z)
      if (dx + dz >= (rect.bevel ?? 0)) fn(x, z)
    }
}
function pocketCells(
  pocket: NaturalPocket,
  fn: (x: number, z: number) => void
) {
  const margin = 1 + (pocket.roughness ?? 0)
  for (
    let x = Math.floor(pocket.x - pocket.rx * margin);
    x <= Math.ceil(pocket.x + pocket.rx * margin);
    x++
  )
    for (
      let z = Math.floor(pocket.z - pocket.rz * margin);
      z <= Math.ceil(pocket.z + pocket.rz * margin);
      z++
    ) {
      const dx = (x - pocket.x) / pocket.rx
      const dz = (z - pocket.z) / pocket.rz
      const theta = Math.atan2(dz, dx)
      const rim =
        1 +
        ((pocket.roughness ?? 0) *
          (Math.sin(theta * 5 + pocket.x) +
            0.5 * Math.cos(theta * 9 + pocket.z))) /
          1.5
      if (Math.hypot(dx, dz) <= rim) fn(x, z)
    }
}
function tunnelCells(
  tunnel: NaturalTunnel,
  fn: (x: number, z: number) => void
) {
  for (let i = 1; i < tunnel.points.length; i++) {
    const a = tunnel.points[i - 1],
      b = tunnel.points[i]
    if (!a || !b) continue
    const length = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z)))
    for (let step = 0; step <= length; step++) {
      const t = step / length
      const radius =
        tunnel.radius * (0.9 + 0.16 * Math.sin((a.x + a.z + step) * 0.35))
      pocketCells(
        {
          x: a.x + (b.x - a.x) * t,
          z: a.z + (b.z - a.z) * t,
          rx: radius,
          rz: radius,
          roughness: 0.08,
        },
        fn
      )
    }
  }
}
function key(x: number, z: number) {
  return `${x},${z}`
}
const edges = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const

/** Build only authored rooms, corridors, adjacent rock walls and the physical gate. */
export function worldBuildAuthoredGround(
  volume: WorldVoxelVolume,
  layout: WorldAuthoredGroundLayout,
  floorBlock: VoxelBlockId
) {
  const floor = new Set<string>()
  for (const rect of [...layout.rooms, ...layout.passages])
    cells(rect, (x, z) => floor.add(key(x, z)))
  for (const pocket of layout.pockets ?? [])
    pocketCells(pocket, (x, z) => floor.add(key(x, z)))
  for (const tunnel of layout.tunnels ?? [])
    tunnelCells(tunnel, (x, z) => floor.add(key(x, z)))
  volume.batch(() => {
    placeFloorAndWalls(volume, floor, layout, floorBlock)
    for (const pillar of layout.pillars ?? [])
      cells(pillar, (x, z) => {
        for (let y = 0; y < layout.wallHeight; y++)
          volume.placeBlock({ cellX: x, cellY: y, cellZ: z }, layout.wallBlock)
      })
    for (const gap of layout.gaps ?? [])
      cells(gap, (x, z) => {
        if (!floor.has(key(x, z))) return
        volume.removeBlock({ cellX: x, cellY: -1, cellZ: z })
        volume.placeBlock(
          { cellX: x, cellY: -1 - gap.depth, cellZ: z },
          floorBlock
        )
      })
    placeNaturalFeatures(volume, layout, floor)
    placeFoundation(volume, layout, floor)
    if (layout.gate) worldSetAuthoredGate(volume, layout.gate, false)
  })
}

function placeFoundation(
  volume: WorldVoxelVolume,
  layout: WorldAuthoredGroundLayout,
  floor: ReadonlySet<string>
) {
  const foundation = layout.foundation
  if (!foundation) return
  cells(foundation.bounds, (x, z) => {
    // Existing floors, walls, pools and ravines already have real supports.
    if (
      floor.has(key(x, z)) ||
      volume.getBlockId({ cellX: x, cellY: -1, cellZ: z }) !== VOXEL_BLOCK.AIR
    )
      return
    volume.placeBlock(
      { cellX: x, cellY: -foundation.depth - 1, cellZ: z },
      foundation.block
    )
  })
}

function placeNaturalFeatures(
  volume: WorldVoxelVolume,
  layout: WorldAuthoredGroundLayout,
  floor: ReadonlySet<string>
) {
  for (const surface of layout.surfaces ?? [])
    pocketCells(surface, (x, z) => {
      if (floor.has(key(x, z)))
        volume.placeBlock({ cellX: x, cellY: -1, cellZ: z }, surface.block)
    })
  for (const pool of layout.pools ?? [])
    pocketCells(pool, (x, z) => {
      if (!floor.has(key(x, z))) return
      for (let y = -pool.depth; y <= -1; y++)
        volume.placeBlock({ cellX: x, cellY: y, cellZ: z }, pool.block)
      volume.placeBlock(
        { cellX: x, cellY: -pool.depth - 1, cellZ: z },
        layout.wallBlock
      )
    })
  for (const rock of layout.rocks ?? [])
    for (let y = 0; y < rock.height; y++) {
      const radius = Math.max(0.55, rock.radius * (1 - y / rock.height))
      pocketCells(
        { x: rock.x, z: rock.z, rx: radius, rz: radius, roughness: 0.16 },
        (x, z) => {
          if (floor.has(key(x, z)))
            volume.placeBlock(
              { cellX: x, cellY: y, cellZ: z },
              rock.block ?? layout.wallBlock
            )
        }
      )
    }
}

function placeFloorAndWalls(
  volume: WorldVoxelVolume,
  floor: ReadonlySet<string>,
  layout: WorldAuthoredGroundLayout,
  floorBlock: VoxelBlockId
) {
  for (const tile of floor) {
    const [x = 0, z = 0] = tile.split(",").map(Number)
    volume.placeBlock({ cellX: x, cellY: -1, cellZ: z }, floorBlock)
    for (const [dx, dz] of edges) {
      if (floor.has(key(x + dx, z + dz))) continue
      placeRockWall(volume, floor, layout, floorBlock, x + dx, z + dz, dx, dz)
    }
  }
}

function placeRockWall(
  volume: WorldVoxelVolume,
  floor: ReadonlySet<string>,
  layout: WorldAuthoredGroundLayout,
  floorBlock: VoxelBlockId,
  x: number,
  z: number,
  dx: number,
  dz: number
) {
  const height = layout.naturalWalls
    ? Math.max(1, layout.wallHeight + Math.round(Math.sin(x * 0.53 + z * 0.7)))
    : layout.wallHeight
  for (let y = -1; y < height; y++)
    volume.placeBlock(
      { cellX: x, cellY: y, cellZ: z },
      layout.naturalWalls && y === height - 1 ? floorBlock : layout.wallBlock
    )
  if (layout.naturalWalls && !floor.has(key(x + dx, z + dz)))
    for (let y = -1; y <= height; y++)
      volume.placeBlock(
        { cellX: x + dx, cellY: y, cellZ: z + dz },
        layout.wallBlock
      )
}

export function worldSetAuthoredGate(
  volume: WorldVoxelVolume,
  gate: WorldAuthoredGate,
  open: boolean
) {
  volume.batch(() =>
    cells(gate.bounds, (x, z) => {
      for (let y = 0; y < gate.height; y++)
        volume.replaceBlock(
          { cellX: x, cellY: y, cellZ: z },
          open ? VOXEL_BLOCK.AIR : gate.block
        )
    })
  )
}
