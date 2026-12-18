import {
  playerAddTileDelta,
  playerLerpWorldBetweenTiles,
  playerLerpWorldPosition,
  playerTileToWorldPosition,
  playerWorldToTilePosition,
} from "@modules/player/utils/player-tile-world-coordinates"
import { describe, expect, it } from "vitest"

describe("player tile world aliases", () => {
  it("re-exports voxel tile math", () => {
    const tile = { tileX: 1, tileZ: -2 }
    expect(playerTileToWorldPosition(tile).y).toBe(0.5)
    expect(playerWorldToTilePosition(playerTileToWorldPosition(tile))).toEqual(
      tile
    )
    expect(playerAddTileDelta(tile, { tileX: 0, tileZ: 1 })).toEqual({
      tileX: 1,
      tileZ: -1,
    })
    expect(
      playerLerpWorldBetweenTiles({ tileX: 0, tileZ: 0 }, { tileX: 1, tileZ: 0 }, 1).x
    ).toBeCloseTo(1.5)
    expect(
      playerLerpWorldPosition(
        { x: 0, y: 0, z: 0 },
        { x: 2, y: 2, z: 2 },
        0.5
      ).y
    ).toBe(1)
  })
})