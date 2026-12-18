import {
  playerClearActiveRollTargetTile,
  playerPeekActiveRollTargetTile,
  playerPeekRollValidationDiagnostic,
  playerRecordRollValidationDiagnostic,
  playerResetRollValidationDiagnosticsForTests,
  playerSetActiveRollTargetTile,
  playerSubscribeRollValidationDiagnostics,
} from "@modules/player/utils/player-roll-validation-diagnostics"
import { afterEach, describe, expect, it, vi } from "vitest"

describe("playerRollValidationDiagnostics", () => {
  afterEach(() => {
    playerResetRollValidationDiagnosticsForTests()
  })

  it("stores last diagnostic and notifies subscribers", () => {
    const listener = vi.fn()
    playerSubscribeRollValidationDiagnostics(listener)

    playerRecordRollValidationDiagnostic({
      accepted: false,
      reason: "path-blocked",
      worldRevision: 3,
      durationMs: 1.5,
      startTile: { tileX: 0, tileZ: 0 },
      targetTile: { tileX: 1, tileZ: 0 },
      stats: { sampledPoseCount: 4, subdivisionCount: 1 },
    })

    expect(playerPeekRollValidationDiagnostic()?.reason).toBe("path-blocked")
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it("tracks active roll target tile", () => {
    const listener = vi.fn()
    playerSubscribeRollValidationDiagnostics(listener)

    playerSetActiveRollTargetTile({ tileX: 2, tileZ: -1 })
    expect(playerPeekActiveRollTargetTile()).toEqual({ tileX: 2, tileZ: -1 })
    expect(listener).toHaveBeenCalled()

    playerClearActiveRollTargetTile()
    expect(playerPeekActiveRollTargetTile()).toBeNull()
  })

  it("unsubscribes listeners", () => {
    const listener = vi.fn()
    const unsubscribe = playerSubscribeRollValidationDiagnostics(listener)
    unsubscribe()
    playerRecordRollValidationDiagnostic({
      accepted: true,
      reason: null,
      worldRevision: 1,
      durationMs: 0,
      startTile: { tileX: 0, tileZ: 0 },
      targetTile: { tileX: 0, tileZ: 0 },
      stats: { sampledPoseCount: 0, subdivisionCount: 0 },
    })
    expect(listener).not.toHaveBeenCalled()
  })
})