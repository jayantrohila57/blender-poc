import {
  worldCreateGameSession,
  worldCreateIsolatedGameSession,
  worldCreateSnapshotFromSession,
  worldDisposeGameSessionForTests,
  worldGetGameSession,
  worldInitGameSession,
  worldPeekGameSession,
} from "@modules/world/utils/world-game-session"
import { createWorldSparseVoxelStorage } from "@modules/world/utils/world-sparse-voxel-storage"
import { WORLD_DEFAULT_SPAWN_TILE, WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import { afterEach, describe, expect, it } from "vitest"

describe("world game session lifecycle", () => {
  afterEach(() => {
    worldDisposeGameSessionForTests()
  })

  it("initializes a seeded session once per lifecycle", () => {
    const first = worldInitGameSession()
    const second = worldInitGameSession()
    expect(second).toBe(first)
    expect(first.getRevision()).toBeGreaterThan(0)
    expect(
      first.volume.getBlockId({
        cellX: WORLD_DEFAULT_SPAWN_TILE.tileX,
        cellY: WORLD_FLOOR_CELL_Y,
        cellZ: WORLD_DEFAULT_SPAWN_TILE.tileZ,
      })
    ).not.toBe("air")
  })

  it("isolates detached sessions from the global singleton", () => {
    const global = worldInitGameSession()
    const isolated = worldCreateIsolatedGameSession({
      storage: createWorldSparseVoxelStorage(),
    })

    expect(isolated).not.toBe(global)
    expect(isolated.volume).not.toBe(global.volume)

    isolated.volume.placeBlock({ cellX: 99, cellY: 0, cellZ: 0 }, "stone")
    expect(global.volume.isOccupied({ cellX: 99, cellY: 0, cellZ: 0 })).toBe(
      false
    )
  })

  it("peeks and requires initialization", () => {
    expect(worldPeekGameSession()).toBeNull()
    expect(() => worldGetGameSession()).toThrow(/not initialized/)

    const session = worldInitGameSession()
    expect(worldPeekGameSession()).toBe(session)
    expect(worldGetGameSession()).toBe(session)
  })

  it("creates snapshots from an explicit session", () => {
    const session = worldCreateIsolatedGameSession()
    const snapshot = worldCreateSnapshotFromSession(session)
    expect(snapshot.revision).toBe(session.getRevision())
    expect(snapshot.occupiedCells.length).toBe(400)
  })

  it("creates snapshots from the active session", () => {
    worldInitGameSession()
    const snapshot = worldCreateSnapshotFromSession()
    expect(snapshot.occupiedCells.length).toBe(400)
  })

  it("allows unseeded sessions for storage contract tests", () => {
    const session = worldCreateGameSession({ seedFloor: false })
    expect(session.getRevision()).toBe(0)
    expect(session.createSnapshot().occupiedCells).toEqual([])
  })
})