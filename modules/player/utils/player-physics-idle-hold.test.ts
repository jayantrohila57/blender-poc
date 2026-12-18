import * as rigidBody from "@modules/player/utils/player-physics-rigid-body"
import {
  playerPhysicsMaybeHoldIdleGroundPose,
  playerResetIdleHoldSignatureForTests,
} from "@modules/player/utils/player-physics-idle-hold"
import {
  worldAttachGameSession,
  worldDisposeGameSessionForTests,
} from "@modules/world/utils/world-game-session"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { RapierRigidBody } from "@workspace/three"
import { afterEach, describe, expect, it, vi } from "vitest"

describe("playerPhysicsMaybeHoldIdleGroundPose", () => {
  afterEach(() => {
    worldDisposeGameSessionForTests()
    playerResetIdleHoldSignatureForTests()
    vi.restoreAllMocks()
  })

  it("skips rigid body writes when the pose signature is unchanged", () => {
    worldAttachGameSession()
    const hold = vi
      .spyOn(rigidBody, "playerPhysicsHoldGroundedIdlePose")
      .mockImplementation(() => {})
    const body = {} as RapierRigidBody
    const position = { x: 0, y: 0.5, z: 0 }
    const orientation = { x: 0, y: 0, z: 0, w: 1 }

    expect(
      playerPhysicsMaybeHoldIdleGroundPose(body, position, orientation)
    ).toBe(true)
    expect(
      playerPhysicsMaybeHoldIdleGroundPose(body, position, orientation)
    ).toBe(true)
    expect(hold).toHaveBeenCalledTimes(1)
  })

  it("returns false when there is no active world session", () => {
    expect(
      playerPhysicsMaybeHoldIdleGroundPose(
        {} as RapierRigidBody,
        { x: 0, y: 0.5, z: 0 },
        { x: 0, y: 0, z: 0, w: 1 }
      )
    ).toBe(false)
  })

  it("returns false when the tile is unsupported", () => {
    const session = worldAttachGameSession()
    session.volume.removeBlock({ cellX: 0, cellY: WORLD_FLOOR_CELL_Y, cellZ: 0 })
    const hold = vi.spyOn(rigidBody, "playerPhysicsHoldGroundedIdlePose")

    expect(
      playerPhysicsMaybeHoldIdleGroundPose(
        {} as RapierRigidBody,
        { x: 0, y: 0.5, z: 0 },
        { x: 0, y: 0, z: 0, w: 1 }
      )
    ).toBe(false)
    expect(hold).not.toHaveBeenCalled()
  })
})