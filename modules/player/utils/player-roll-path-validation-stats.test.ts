import {
  playerRollPathValidationStatsBegin,
  playerRollPathValidationStatsEnd,
  playerRollPathValidationStatsRecordPose,
  playerRollPathValidationStatsRecordSubdivision,
  playerRollPathValidationStatsResetForTests,
} from "@modules/player/utils/player-roll-path-validation-stats"
import { afterEach, describe, expect, it } from "vitest"

describe("playerRollPathValidationStats", () => {
  afterEach(() => {
    playerRollPathValidationStatsResetForTests()
  })

  it("tracks poses and subdivisions within a validation window", () => {
    playerRollPathValidationStatsBegin()
    playerRollPathValidationStatsRecordPose()
    playerRollPathValidationStatsRecordPose()
    playerRollPathValidationStatsRecordSubdivision()
    expect(playerRollPathValidationStatsEnd()).toEqual({
      sampledPoseCount: 2,
      subdivisionCount: 1,
    })
  })

  it("resets active stats after end", () => {
    playerRollPathValidationStatsBegin()
    playerRollPathValidationStatsRecordPose()
    playerRollPathValidationStatsEnd()
    expect(playerRollPathValidationStatsEnd()).toEqual({
      sampledPoseCount: 0,
      subdivisionCount: 0,
    })
  })
})