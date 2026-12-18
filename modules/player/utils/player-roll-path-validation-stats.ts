export type PlayerRollPathValidationStats = {
  sampledPoseCount: number
  subdivisionCount: number
}

let activeStats: PlayerRollPathValidationStats | null = null

export function playerRollPathValidationStatsBegin(): PlayerRollPathValidationStats {
  activeStats = { sampledPoseCount: 0, subdivisionCount: 0 }
  return activeStats
}

export function playerRollPathValidationStatsRecordPose(): void {
  if (activeStats) {
    activeStats.sampledPoseCount += 1
  }
}

export function playerRollPathValidationStatsRecordSubdivision(): void {
  if (activeStats) {
    activeStats.subdivisionCount += 1
  }
}

export function playerRollPathValidationStatsEnd(): PlayerRollPathValidationStats {
  const stats = activeStats ?? { sampledPoseCount: 0, subdivisionCount: 0 }
  activeStats = null
  return stats
}

/** @internal Test isolation */
export function playerRollPathValidationStatsResetForTests(): void {
  activeStats = null
}