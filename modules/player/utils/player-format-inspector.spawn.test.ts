import {
  playerFormatSpawnRecoveryStatus,
  playerFormatTileRestingSupported,
} from "@modules/player/utils/player-format-inspector"
import { describe, expect, it } from "vitest"

describe("player inspector spawn helpers", () => {
  it("formats tile resting support and recovery labels", () => {
    expect(playerFormatTileRestingSupported(null)).toBe("—")
    expect(playerFormatTileRestingSupported(true)).toBe("Yes")
    expect(playerFormatTileRestingSupported(false)).toBe("No")

    expect(playerFormatSpawnRecoveryStatus(null)).toBe("—")
    expect(playerFormatSpawnRecoveryStatus("none")).toBe("—")
    expect(playerFormatSpawnRecoveryStatus("applied")).toBe("Recovered to spawn")
    expect(playerFormatSpawnRecoveryStatus("custom")).toBe("custom")
  })
})