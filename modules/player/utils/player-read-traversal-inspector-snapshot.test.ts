import { playerReadTraversalInspectorSnapshot } from "@modules/player/utils/player-read-traversal-inspector-snapshot"
import { playerRecordRollValidationDiagnostic } from "@modules/player/utils/player-roll-validation-diagnostics"
import { playerResetRollValidationDiagnosticsForTests } from "@modules/player/utils/player-roll-validation-diagnostics"
import { PLAYER_WORLD } from "@modules/player/player.constants"
import {
  worldDisposeGameSessionForTests,
  worldInitGameSession,
} from "@modules/world/utils/world-game-session"
import { afterEach, describe, expect, it } from "vitest"

describe("playerReadTraversalInspectorSnapshot", () => {
  afterEach(() => {
    worldDisposeGameSessionForTests()
    playerResetRollValidationDiagnosticsForTests()
  })

  it("returns null world fields without a session", () => {
    const snapshot = playerReadTraversalInspectorSnapshot({
      tilePosition: PLAYER_WORLD.initialTile,
      position: PLAYER_WORLD.initialPosition,
      orientationQuaternion: { x: 0, y: 0, z: 0, w: 1 },
    })

    expect(snapshot.worldRevision).toBeNull()
    expect(snapshot.supportTopYMeters).toBeNull()
  })

  it("reads support and traversal from the active session", () => {
    worldInitGameSession()
    const snapshot = playerReadTraversalInspectorSnapshot({
      tilePosition: PLAYER_WORLD.initialTile,
      position: PLAYER_WORLD.initialPosition,
      orientationQuaternion: { x: 0, y: 0, z: 0, w: 1 },
    })

    expect(snapshot.worldRevision).toBeGreaterThan(0)
    expect(snapshot.sessionGeneration).toBeGreaterThan(0)
    expect(snapshot.supportTopYMeters).toBe(0)
    expect(snapshot.currentTileRestingSupported).toBe(true)
    expect(snapshot.targetTraversalEligible).toBe(true)
  })

  it("uses the last validation target tile when no active roll target is set", () => {
    worldInitGameSession()
    playerRecordRollValidationDiagnostic({
      accepted: false,
      reason: "path-blocked",
      worldRevision: 1,
      durationMs: 0,
      startTile: { tileX: 0, tileZ: 0 },
      targetTile: { tileX: 1, tileZ: 0 },
      stats: { sampledPoseCount: 0, subdivisionCount: 0 },
    })

    const snapshot = playerReadTraversalInspectorSnapshot({
      tilePosition: PLAYER_WORLD.initialTile,
      position: PLAYER_WORLD.initialPosition,
      orientationQuaternion: { x: 0, y: 0, z: 0, w: 1 },
    })

    expect(snapshot.targetTile).toEqual({ tileX: 1, tileZ: 0 })
  })
})