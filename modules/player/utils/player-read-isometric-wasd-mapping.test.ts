import { playerReadIsometricWasdMapping } from "@modules/player/utils/player-read-isometric-wasd-mapping"
import { describe, expect, it } from "vitest"

describe("playerReadIsometricWasdMapping", () => {
  it("returns inspector rows for each screen direction", () => {
    const mapping = playerReadIsometricWasdMapping()
    expect(mapping.w.keys).toContain("W")
    expect(mapping.s.gridAxis).toBeTruthy()
    expect(mapping.a.gridAxis).toMatch(/[XZ−+-]/)
    expect(mapping.d.gridAxis).toBeTruthy()
  })
})