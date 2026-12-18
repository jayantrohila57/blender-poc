import { usePlayerStore } from "@modules/player/stores/player-store"
import { PLAYER_WORLD } from "@modules/player/player.constants"
import { playerPhysicsApplyIdleSupportRecovery } from "@modules/player/utils/player-physics-idle-recovery-step"
import * as rigidBody from "@modules/player/utils/player-physics-rigid-body"
import {
  worldAttachGameSession,
  worldDisposeGameSessionForTests,
} from "@modules/world/utils/world-game-session"
import type { RapierRigidBody } from "@workspace/three"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

describe("playerPhysicsApplyIdleSupportRecovery", () => {
  beforeEach(() => {
    usePlayerStore.setState({
      tilePosition: { ...PLAYER_WORLD.initialTile },
      position: { ...PLAYER_WORLD.initialPosition },
      orientationQuaternion: { x: 0, y: 0, z: 0, w: 1 },
      isRolling: false,
      speedMetersPerSecond: 0,
      movementState: "idle",
    })
  })

  afterEach(() => {
    worldDisposeGameSessionForTests()
    vi.restoreAllMocks()
  })

  it("snaps the rigid body after recovery applies", () => {
    const session = worldAttachGameSession()
    session.volume.removeBlock({ cellX: 0, cellY: -1, cellZ: 0 })
    const enter = vi
      .spyOn(rigidBody, "playerPhysicsEnterGroundedIdleMode")
      .mockImplementation(() => {})

    playerPhysicsApplyIdleSupportRecovery({} as RapierRigidBody)
    expect(enter).toHaveBeenCalledTimes(1)
  })

  it("no-ops without a session or when recovery does not apply", () => {
    const enter = vi
      .spyOn(rigidBody, "playerPhysicsEnterGroundedIdleMode")
      .mockImplementation(() => {})

    playerPhysicsApplyIdleSupportRecovery({} as RapierRigidBody)
    worldAttachGameSession()
    playerPhysicsApplyIdleSupportRecovery({} as RapierRigidBody)

    expect(enter).not.toHaveBeenCalled()
  })
})