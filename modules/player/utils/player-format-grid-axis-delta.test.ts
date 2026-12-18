import { playerFormatGridAxisDelta } from "@modules/player/utils/player-format-grid-axis-delta"
import { describe, expect, it } from "vitest"

describe("playerFormatGridAxisDelta", () => {
  it("delegates to voxel rook labels", () => {
    expect(playerFormatGridAxisDelta({ tileX: 0, tileZ: 1 })).toBe("+Z")
  })
})