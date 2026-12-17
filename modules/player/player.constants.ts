import type { PlayerPosition } from "@modules/player/player.types"

export const PLAYER_WORLD = {
  sizeMeters: 1,
  /** Box centre — bottom face rests on the ground (y = 0). */
  initialPosition: { x: 0, y: 0.5, z: 0 } satisfies PlayerPosition,
  idleSpeedThresholdMetersPerSecond: 0.01,
  moveSpeedMetersPerSecond: 6,
} as const
