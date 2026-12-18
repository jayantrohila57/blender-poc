import {
  playerPeekSpawnRecoveryDiagnostic,
  playerRecordSpawnRecoveryDiagnostic,
  playerResetSpawnRecoveryDiagnosticsForTests,
  playerSubscribeSpawnRecoveryDiagnostics,
} from "@modules/player/utils/player-spawn-recovery-diagnostics"
import { describe, expect, it, vi } from "vitest"

describe("playerSpawnRecoveryDiagnostics", () => {
  it("stores and notifies listeners", () => {
    playerResetSpawnRecoveryDiagnosticsForTests()
    const listener = vi.fn()
    playerSubscribeSpawnRecoveryDiagnostics(listener)

    playerRecordSpawnRecoveryDiagnostic({
      status: "applied",
      worldRevision: 2,
      fromTile: { tileX: 0, tileZ: 0 },
      toTile: { tileX: 1, tileZ: 0 },
    })

    expect(playerPeekSpawnRecoveryDiagnostic()?.status).toBe("applied")
    expect(listener).toHaveBeenCalledTimes(1)

    const unsubscribe = playerSubscribeSpawnRecoveryDiagnostics(vi.fn())
    unsubscribe()
  })
})