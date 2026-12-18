import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import { describe, expect, it, vi } from "vitest"

describe("WorldVoxelVolume revision and subscriptions", () => {
  it("starts at revision zero", () => {
    const volume = createWorldVoxelVolume()
    expect(volume.getRevision()).toBe(0)
    expect(volume.createSnapshot().revision).toBe(0)
    expect(volume.createSnapshot().occupiedCells).toEqual([])
  })

  it("increments revision on real mutations only", () => {
    const volume = createWorldVoxelVolume()
    const cell = { cellX: 0, cellY: -1, cellZ: 0 }

    volume.placeBlock(cell, "grass")
    expect(volume.getRevision()).toBe(1)

    volume.placeBlock(cell, "grass")
    expect(volume.getRevision()).toBe(1)

    volume.replaceBlock(cell, "stone")
    expect(volume.getRevision()).toBe(2)

    volume.replaceBlock(cell, "stone")
    expect(volume.getRevision()).toBe(2)

    volume.removeBlock(cell)
    expect(volume.getRevision()).toBe(3)

    expect(volume.removeBlock(cell)).toBe(false)
    expect(volume.getRevision()).toBe(3)

    volume.placeBlock(cell, "air")
    expect(volume.getRevision()).toBe(3)
  })

  it("notifies subscribers on revision changes", () => {
    const volume = createWorldVoxelVolume()
    const listener = vi.fn()
    const unsubscribe = volume.subscribe(listener)

    volume.placeBlock({ cellX: 1, cellY: 0, cellZ: 1 }, "dirt")
    expect(listener).toHaveBeenCalledTimes(1)
    expect(listener).toHaveBeenLastCalledWith({ revision: 1 })

    volume.placeBlock({ cellX: 1, cellY: 0, cellZ: 1 }, "dirt")
    expect(listener).toHaveBeenCalledTimes(1)

    unsubscribe()
    volume.placeBlock({ cellX: 2, cellY: 0, cellZ: 2 }, "dirt")
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it("snapshots are immutable copies of occupied cells", () => {
    const volume = createWorldVoxelVolume()
    volume.placeBlock({ cellX: -2, cellY: -1, cellZ: 3 }, "wood")

    const snapshot = volume.createSnapshot()
    expect(snapshot.occupiedCells).toEqual([
      {
        cell: { cellX: -2, cellY: -1, cellZ: 3 },
        blockId: "wood",
      },
    ])

    volume.removeBlock({ cellX: -2, cellY: -1, cellZ: 3 })
    expect(snapshot.occupiedCells).toHaveLength(1)
    expect(volume.createSnapshot().occupiedCells).toEqual([])
  })

  it("forwards enumeration to storage", () => {
    const volume = createWorldVoxelVolume()
    volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 0 }, "stone")
    volume.placeBlock({ cellX: 1, cellY: 0, cellZ: 0 }, "stone")

    const keys: string[] = []
    volume.forEachOccupiedCell((cell) => {
      keys.push(`${cell.cellX},${cell.cellY},${cell.cellZ}`)
    })
    keys.sort()
    expect(keys).toEqual(["0,0,0", "1,0,0"])
  })
})