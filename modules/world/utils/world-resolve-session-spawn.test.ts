import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import { worldResolveSessionSpawn } from "@modules/world/utils/world-resolve-session-spawn"
import { worldSeedFlatPlayfieldFloor } from "@modules/world/utils/world-seed-flat-playfield-floor"
import { WORLD_DEFAULT_SPAWN_TILE, WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import { describe, expect, it } from "vitest"

describe("worldResolveSessionSpawn", () => {
  it("keeps configured spawn when valid", () => {
    const volume = createWorldVoxelVolume()
    worldSeedFlatPlayfieldFloor(volume)
    const state = worldResolveSessionSpawn(volume, WORLD_DEFAULT_SPAWN_TILE)

    expect(state.usedFallback).toBe(false)
    expect(state.resolvedTile).toEqual(WORLD_DEFAULT_SPAWN_TILE)
    expect(state.validation.valid).toBe(true)
  })

  it("falls back deterministically when configured spawn is blocked", () => {
    const volume = createWorldVoxelVolume()
    worldSeedFlatPlayfieldFloor(volume)
    volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 0 }, "stone")
    const state = worldResolveSessionSpawn(volume, WORLD_DEFAULT_SPAWN_TILE)

    expect(state.usedFallback).toBe(true)
    expect(state.resolvedTile).toEqual({ tileX: -10, tileZ: -10 })
    expect(state.validation.valid).toBe(true)
  })

  it("returns null when no playable tile is spawn-valid", () => {
    const volume = createWorldVoxelVolume()
    const state = worldResolveSessionSpawn(volume, WORLD_DEFAULT_SPAWN_TILE)

    expect(state.resolvedTile).toBeNull()
    expect(state.usedFallback).toBe(true)
  })

  it("re-resolves after volume mutations through a fresh session getSpawnState read", () => {
    const volume = createWorldVoxelVolume()
    worldSeedFlatPlayfieldFloor(volume)
    const first = worldResolveSessionSpawn(volume, WORLD_DEFAULT_SPAWN_TILE)
    expect(first.resolvedTile).toEqual(WORLD_DEFAULT_SPAWN_TILE)

    volume.removeBlock({
      cellX: WORLD_DEFAULT_SPAWN_TILE.tileX,
      cellY: WORLD_FLOOR_CELL_Y,
      cellZ: WORLD_DEFAULT_SPAWN_TILE.tileZ,
    })
    const second = worldResolveSessionSpawn(volume, WORLD_DEFAULT_SPAWN_TILE)
    expect(second.usedFallback).toBe(true)
    expect(second.resolvedTile).not.toEqual(WORLD_DEFAULT_SPAWN_TILE)
    expect(second.resolvedTile).not.toBeNull()
  })
})