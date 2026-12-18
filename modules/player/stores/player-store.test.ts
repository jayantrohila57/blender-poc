import { PLAYER_WORLD } from "@modules/player/player.constants"
import {
  playerSampleSpeedMetersPerSecond,
  usePlayerStore,
} from "@modules/player/stores/player-store"
import { beforeEach, describe, expect, it } from "vitest"

describe("usePlayerStore", () => {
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

  it("commits roll end into settling with aligned tile/world pose", () => {
    const target = { tileX: 2, tileZ: -1 }
    const orientation = { x: 0.1, y: 0, z: 0, w: 0.995 }

    usePlayerStore.getState().commitRollEnd(target, orientation)

    const state = usePlayerStore.getState()
    expect(state.tilePosition).toEqual(target)
    expect(state.movementState).toBe("settling")
    expect(state.isRolling).toBe(false)
    expect(state.orientationQuaternion).toEqual(orientation)
  })

  it("updates tile position and snaps world alignment", () => {
    usePlayerStore.getState().setTilePosition({ tileX: 3, tileZ: 1 })
    expect(usePlayerStore.getState().tilePosition).toEqual({ tileX: 3, tileZ: 1 })
    usePlayerStore.getState().snapWorldPositionToTiles()
    expect(usePlayerStore.getState().position.x).toBeCloseTo(3.5)
  })

  it("sets rolling flag", () => {
    usePlayerStore.getState().setRolling(true)
    expect(usePlayerStore.getState().isRolling).toBe(true)
  })

  it("skips redundant setters when values are unchanged", () => {
    const before = usePlayerStore.getState().position
    usePlayerStore.getState().setPosition({ ...before })
    expect(usePlayerStore.getState().position).toBe(before)

    usePlayerStore.getState().setTilePosition({ ...usePlayerStore.getState().tilePosition })
    usePlayerStore
      .getState()
      .setKinematics({ movementState: "idle", speedMetersPerSecond: 0 })
  })

  it("applies position and kinematics updates when changed", () => {
    usePlayerStore.getState().setPosition({ x: 9, y: 0.5, z: -1 })
    expect(usePlayerStore.getState().position.x).toBe(9)
    usePlayerStore.getState().setKinematics({
      movementState: "falling",
      speedMetersPerSecond: 4,
    })
    expect(usePlayerStore.getState().movementState).toBe("falling")
    expect(usePlayerStore.getState().speedMetersPerSecond).toBe(4)
  })

  it("syncs tile from simulation pose when at rest", () => {
    usePlayerStore.getState().applySimulationPose(
      { x: 2.5, y: 0.5, z: 1.5 },
      { x: 0, y: 0, z: 0, w: 1 },
      {
        movementState: "idle",
        speedMetersPerSecond: 0,
        syncTileWhenAtRest: true,
      }
    )
    expect(usePlayerStore.getState().tilePosition).toEqual({ tileX: 2, tileZ: 1 })
  })

  it("applyRollFramePose marks rolling kinematics", () => {
    usePlayerStore.getState().applyRollFramePose(
      { x: 1, y: 0.5, z: 1 },
      { x: 0, y: 0, z: 0, w: 1 },
      3
    )
    const state = usePlayerStore.getState()
    expect(state.movementState).toBe("rolling")
    expect(state.isRolling).toBe(true)
    expect(state.speedMetersPerSecond).toBe(3)
  })

  it("finishPostRollSettling returns to idle", () => {
    usePlayerStore.getState().commitRollEnd({ tileX: 0, tileZ: 0 }, {
      x: 0,
      y: 0,
      z: 0,
      w: 1,
    })
    usePlayerStore.getState().finishPostRollSettling()
    expect(usePlayerStore.getState().movementState).toBe("idle")
  })
})

describe("playerSampleSpeedMetersPerSecond", () => {
  it("returns zero for non-positive delta", () => {
    expect(
      playerSampleSpeedMetersPerSecond(
        { x: 1, y: 0, z: 0 },
        { x: 0, y: 0, z: 0 },
        0
      )
    ).toBe(0)
  })

  it("computes Euclidean speed", () => {
    expect(
      playerSampleSpeedMetersPerSecond(
        { x: 3, y: 4, z: 0 },
        { x: 0, y: 0, z: 0 },
        1
      )
    ).toBe(5)
  })
})