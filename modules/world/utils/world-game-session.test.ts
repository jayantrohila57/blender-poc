import { worldBuildVoxelColliderDescriptors } from "@modules/world/utils/world-build-voxel-collider-descriptors"
import {
  worldAttachGameSession,
  worldCreateGameSession,
  worldCreateIsolatedGameSession,
  worldCreateSnapshotFromSession,
  worldDetachGameSession,
  worldDisposeGameSessionForTests,
  worldGetGameSession,
  worldInitGameSession,
  worldPeekGameSession,
  worldPeekGameSessionAttachCount,
} from "@modules/world/utils/world-game-session"
import { createWorldSparseVoxelStorage } from "@modules/world/utils/world-sparse-voxel-storage"
import {
  WORLD_DEFAULT_SPAWN_TILE,
  WORLD_FLOOR_CELL_Y,
} from "@modules/world/world.constants"
import * as resolveSpawn from "@modules/world/utils/world-resolve-session-spawn"
import { afterEach, describe, expect, it, vi } from "vitest"

describe("world game session lifecycle", () => {
  afterEach(() => {
    worldDisposeGameSessionForTests()
  })

  it("ignores detach when no canvas is attached", () => {
    worldDetachGameSession()
    expect(worldPeekGameSessionAttachCount()).toBe(0)
  })

  it("ref-counts canvas attach and detach", () => {
    expect(worldPeekGameSessionAttachCount()).toBe(0)

    const first = worldAttachGameSession()
    expect(worldPeekGameSessionAttachCount()).toBe(1)
    const second = worldAttachGameSession()
    expect(second).toBe(first)
    expect(worldPeekGameSessionAttachCount()).toBe(2)

    worldDetachGameSession()
    expect(worldPeekGameSession()).toBe(first)
    worldDetachGameSession()
    expect(worldPeekGameSession()).toBeNull()
    expect(worldPeekGameSessionAttachCount()).toBe(0)
  })

  it("initializes a seeded session on first attach", () => {
    const session = worldAttachGameSession()
    expect(session.getRevision()).toBeGreaterThan(0)
    expect(session.getSessionGeneration()).toBeGreaterThan(0)
    expect(session.getSpawnState().resolvedTile).toEqual(
      WORLD_DEFAULT_SPAWN_TILE
    )
    expect(
      session.volume.getBlockId({
        cellX: WORLD_DEFAULT_SPAWN_TILE.tileX,
        cellY: WORLD_FLOOR_CELL_Y,
        cellZ: WORLD_DEFAULT_SPAWN_TILE.tileZ,
      })
    ).not.toBe("air")

    worldDetachGameSession()
  })

  it("isolates detached sessions from the global singleton", () => {
    const global = worldAttachGameSession()
    const isolated = worldCreateIsolatedGameSession({
      storage: createWorldSparseVoxelStorage(),
    })

    expect(isolated).not.toBe(global)
    expect(isolated.volume).not.toBe(global.volume)

    isolated.volume.placeBlock({ cellX: 99, cellY: 0, cellZ: 0 }, "stone")
    expect(global.volume.isOccupied({ cellX: 99, cellY: 0, cellZ: 0 })).toBe(
      false
    )

    worldDetachGameSession()
  })

  it("peeks and requires initialization", () => {
    expect(worldPeekGameSession()).toBeNull()
    expect(() => worldGetGameSession()).toThrow(/not initialized/)

    const session = worldInitGameSession()
    expect(worldPeekGameSession()).toBe(session)
    expect(worldGetGameSession()).toBe(session)
    worldDetachGameSession()
  })

  it("creates snapshots from an explicit session", () => {
    const session = worldCreateIsolatedGameSession()
    const snapshot = worldCreateSnapshotFromSession(session)
    expect(snapshot.revision).toBe(session.getRevision())
    expect(snapshot.occupiedCells.length).toBe(400)
  })

  it("creates snapshots from the active session", () => {
    worldAttachGameSession()
    const snapshot = worldCreateSnapshotFromSession()
    expect(snapshot.occupiedCells.length).toBe(400)
    worldDetachGameSession()
  })

  it("remounts like Strict Mode without duplicating the active volume", () => {
    const mounted = worldAttachGameSession()
    const revision = mounted.getRevision()
    const collidersBefore = worldBuildVoxelColliderDescriptors(
      mounted.createSnapshot()
    ).colliderCount

    worldDetachGameSession()
    expect(worldPeekGameSession()).toBeNull()

    const remounted = worldAttachGameSession()
    expect(remounted).not.toBe(mounted)
    expect(remounted.getRevision()).toBeGreaterThan(0)
    expect(
      worldBuildVoxelColliderDescriptors(remounted.createSnapshot())
        .colliderCount
    ).toBe(collidersBefore)
    expect(revision).toBeGreaterThan(0)

    worldDetachGameSession()
  })

  it("allows unseeded sessions for storage contract tests", () => {
    const session = worldCreateGameSession({ seedFloor: false })
    expect(session.getRevision()).toBe(0)
    expect(session.createSnapshot().occupiedCells).toEqual([])
  })

  it("throws when a seeded playfield resolves no spawn tile", () => {
    vi.spyOn(resolveSpawn, "worldResolveSessionSpawn").mockReturnValue({
      configuredTile: WORLD_DEFAULT_SPAWN_TILE,
      resolvedTile: null,
      usedFallback: true,
      validation: { valid: false, reasons: ["missing-support"] },
      playableTileBounds: {
        minTileX: -10,
        maxTileX: 10,
        minTileZ: -10,
        maxTileZ: 10,
      },
    })

    expect(() => worldCreateGameSession()).toThrow(/No valid spawn tile/)
    vi.restoreAllMocks()
  })
})
