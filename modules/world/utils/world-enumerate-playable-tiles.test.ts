import { worldEnumeratePlayableTiles } from "@modules/world/utils/world-enumerate-playable-tiles"
import { describe, expect, it } from "vitest"

describe("worldEnumeratePlayableTiles", () => {
  it("lists tiles in row-major order for a small bounds window", () => {
    const tiles = worldEnumeratePlayableTiles({
      minTileX: -1,
      maxTileX: 0,
      minTileZ: 1,
      maxTileZ: 2,
    })

    expect(tiles).toEqual([
      { tileX: -1, tileZ: 1 },
      { tileX: 0, tileZ: 1 },
      { tileX: -1, tileZ: 2 },
      { tileX: 0, tileZ: 2 },
    ])
  })
})