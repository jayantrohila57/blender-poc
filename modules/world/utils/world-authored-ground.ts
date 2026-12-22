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
export type WorldAuthoredGroundLayout = Readonly<{
  rooms: readonly WorldAuthoredRect[]
  passages: readonly WorldAuthoredRect[]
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
    if (layout.gate) worldSetAuthoredGate(volume, layout.gate, false)
  })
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
      for (let y = -1; y < layout.wallHeight; y++)
        volume.placeBlock(
          { cellX: x + dx, cellY: y, cellZ: z + dz },
          layout.wallBlock
        )
    }
  }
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
