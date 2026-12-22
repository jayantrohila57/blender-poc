import {
  VOXEL_BLOCK,
  VOXEL_CHUNK_SIZE,
  type VoxelBlockId,
  type VoxelTileCoord,
  voxelChunkCoord,
  voxelChunkKey,
} from "@modules/voxel"
import {
  type WorldAuthoredGroundLayout,
  worldBuildAuthoredGround,
} from "@modules/world/utils/world-authored-ground"
import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import {
  type WorldPlayableTileBounds,
  worldTileIsInsidePlayableBounds,
} from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldTileToFloorCellCoord } from "@modules/world/utils/world-tile-floor-cell"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export type WorldFlatGroundProfile = Readonly<{
  bounds: WorldPlayableTileBounds
  spawn: VoxelTileCoord
  destination: VoxelTileCoord
  block: VoxelBlockId
  chunkRadius: number
  authored?: WorldAuthoredGroundLayout
  /** Ordered, deterministic terrain layers, streamed with their floor chunk. */
  terrain?: readonly Readonly<{
    bounds: WorldPlayableTileBounds
    minY: number
    maxY: number
    block: VoxelBlockId
  }>[]
  spawnPad?: Readonly<{
    radius: number
    block: VoxelBlockId
    centerBlock: VoxelBlockId
  }>
}>

export function worldFlatGroundChunkKey(tile: VoxelTileCoord) {
  return voxelChunkKey(voxelChunkCoord(worldTileToFloorCellCoord(tile)))
}

function spawnPadTiles(profile: WorldFlatGroundProfile): VoxelTileCoord[] {
  if (!profile.spawnPad) return []
  const tiles: VoxelTileCoord[] = []
  const { radius } = profile.spawnPad
  for (let x = -radius; x <= radius; x++)
    for (let z = -radius; z <= radius; z++) {
      const tile = {
        tileX: profile.spawn.tileX + x,
        tileZ: profile.spawn.tileZ + z,
      }
      if (worldTileIsInsidePlayableBounds(tile, profile.bounds))
        tiles.push(tile)
    }
  return tiles
}

function desiredChunks(
  profile: WorldFlatGroundProfile,
  center: VoxelTileCoord
) {
  const chunk = voxelChunkCoord(worldTileToFloorCellCoord(center))
  const keys = new Set([
    worldFlatGroundChunkKey(profile.spawn),
    ...spawnPadTiles(profile).map(worldFlatGroundChunkKey),
  ])
  for (
    let x = chunk.cellX - profile.chunkRadius;
    x <= chunk.cellX + profile.chunkRadius;
    x++
  ) {
    for (
      let z = chunk.cellZ - profile.chunkRadius;
      z <= chunk.cellZ + profile.chunkRadius;
      z++
    ) {
      keys.add(voxelChunkKey({ cellX: x, cellY: chunk.cellY, cellZ: z }))
    }
  }
  return keys
}

function applyTerrainChunk(
  volume: WorldVoxelVolume,
  profile: WorldFlatGroundProfile,
  key: string
) {
  const [cx = 0, , cz = 0] = key.split(",").map(Number)
  const edge = VOXEL_CHUNK_SIZE
  for (const patch of profile.terrain ?? []) {
    for (
      let x = Math.max(
        profile.bounds.minTileX,
        patch.bounds.minTileX,
        cx * edge
      );
      x <=
      Math.min(
        profile.bounds.maxTileX,
        patch.bounds.maxTileX,
        cx * edge + edge - 1
      );
      x++
    )
      for (
        let z = Math.max(
          profile.bounds.minTileZ,
          patch.bounds.minTileZ,
          cz * edge
        );
        z <=
        Math.min(
          profile.bounds.maxTileZ,
          patch.bounds.maxTileZ,
          cz * edge + edge - 1
        );
        z++
      )
        for (let y = patch.minY; y <= patch.maxY; y++)
          volume.placeBlock({ cellX: x, cellY: y, cellZ: z }, patch.block)
  }
}

function fillChunk(
  volume: WorldVoxelVolume,
  profile: WorldFlatGroundProfile,
  key: string
) {
  const [cx = 0, , cz = 0] = key.split(",").map(Number)
  const { bounds, spawn, destination, block } = profile
  const edge = VOXEL_CHUNK_SIZE
  for (
    let x = Math.max(bounds.minTileX, cx * edge);
    x <= Math.min(bounds.maxTileX, cx * edge + edge - 1);
    x++
  ) {
    for (
      let z = Math.max(bounds.minTileZ, cz * edge);
      z <= Math.min(bounds.maxTileZ, cz * edge + edge - 1);
      z++
    ) {
      const id =
        x === spawn.tileX && z === spawn.tileZ
          ? VOXEL_BLOCK.BEDROCK
          : x === destination.tileX && z === destination.tileZ
            ? VOXEL_BLOCK.SAND
            : block
      volume.placeBlock({ cellX: x, cellY: WORLD_FLOOR_CELL_Y, cellZ: z }, id)
    }
  }
  applyTerrainChunk(volume, profile, key)
}

/** Deterministic ground streaming. Keep spawn support and discard unloaded unmodified terrain. */
export function worldSyncFlatGroundWindow(
  volume: WorldVoxelVolume,
  profile: WorldFlatGroundProfile,
  center: VoxelTileCoord,
  refreshTerrain = false,
  checkpoint?: VoxelTileCoord | null
) {
  const desired = desiredChunks(profile, center)
  if (checkpoint) desired.add(worldFlatGroundChunkKey(checkpoint))
  const chunks = volume.getChunks()
  if (profile.authored) {
    // Authored data remains stored; only local columns participate in rendering and physics.
    volume.batch(() => {
      for (const chunk of chunks) {
        const floorKey = worldFlatGroundChunkKey({
          tileX: chunk.origin.cellX,
          tileZ: chunk.origin.cellZ,
        })
        volume.setChunkLoaded(chunk.key, desired.has(floorKey))
      }
    })
    return
  }
  const present = new Set(chunks.map((chunk) => chunk.key))
  volume.batch(() => {
    for (const chunk of chunks) {
      const [x = 0, , z = 0] = chunk.key.split(",").map(Number)
      const floorKey = worldFlatGroundChunkKey({
        tileX: x * VOXEL_CHUNK_SIZE,
        tileZ: z * VOXEL_CHUNK_SIZE,
      })
      if (desired.has(floorKey)) {
        volume.setChunkLoaded(chunk.key, true)
      } else {
        const cells: Parameters<WorldVoxelVolume["removeBlock"]>[0][] = []
        volume.forEachChunkCell(chunk.key, (cell) => cells.push(cell))
        for (const cell of cells) volume.removeBlock(cell)
      }
    }
    for (const key of desired)
      if (!present.has(key)) fillChunk(volume, profile, key)
      else if (refreshTerrain) applyTerrainChunk(volume, profile, key)
    // Stamp real pad blocks after generation; this also upgrades existing saves.
    stampSpawnPad(volume, profile)
  })
}

export function worldBuildFlatGround(
  profile: WorldFlatGroundProfile,
  streamAuthored = true
) {
  const volume = createWorldVoxelVolume()
  if (profile.authored) {
    worldBuildAuthoredGround(volume, profile.authored, profile.block)
    stampSpawnPad(volume, profile)
    if (streamAuthored)
      worldSyncFlatGroundWindow(volume, profile, profile.spawn)
  } else worldSyncFlatGroundWindow(volume, profile, profile.spawn)
  return { volume, bounds: profile.bounds, configuredSpawnTile: profile.spawn }
}

function stampSpawnPad(
  volume: WorldVoxelVolume,
  profile: WorldFlatGroundProfile
) {
  if (!profile.spawnPad) return
  for (const tile of spawnPadTiles(profile)) {
    const center =
      tile.tileX === profile.spawn.tileX && tile.tileZ === profile.spawn.tileZ
    volume.placeBlock(
      worldTileToFloorCellCoord(tile),
      center ? profile.spawnPad.centerBlock : profile.spawnPad.block
    )
  }
}
