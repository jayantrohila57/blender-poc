import {
  worldTileToFloorCellCoord,
  worldTileToSpawnBodyCellCoord,
} from "@modules/world/utils/world-tile-floor-cell"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import { describe, expect, it } from "vitest"

describe("worldTileToFloorCellCoord", () => {
  it("maps tiles to floor layer cells", () => {
    expect(worldTileToFloorCellCoord({ tileX: -3, tileZ: 4 })).toEqual({
      cellX: -3,
      cellY: WORLD_FLOOR_CELL_Y,
      cellZ: 4,
    })
  })
})

describe("worldTileToSpawnBodyCellCoord", () => {
  it("maps tiles to the player body clearance cell", () => {
    expect(worldTileToSpawnBodyCellCoord({ tileX: 0, tileZ: 0 })).toEqual({
      cellX: 0,
      cellY: 0,
      cellZ: 0,
    })
  })
})