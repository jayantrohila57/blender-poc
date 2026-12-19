import type {
  PlayerMotion,
  PlayerOrientationQuaternion,
} from "@modules/player/player.types"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"

/** Matches `playerIsometricCardinalToTileDelta` (−Z north on the map). */
const DIRECTION_YAW: Readonly<Record<PlayerInputDirection, number>> = {
  up: 0,
  right: Math.PI / 2,
  down: Math.PI,
  left: (3 * Math.PI) / 2,
}

export function mapYawFromInputDirection(
  direction: PlayerInputDirection | null
): number | null {
  if (!direction) return null
  return DIRECTION_YAW[direction] ?? null
}

export function mapYawFromQuaternion(
  orientation: PlayerOrientationQuaternion
): number {
  const { x, y, z, w } = orientation
  return Math.atan2(2 * (w * y + x * z), 1 - 2 * (y * y + z * z))
}

export function mapResolvePlayerYaw(
  orientation: PlayerOrientationQuaternion,
  motion: PlayerMotion
): number {
  if (motion.phase === "rolling" || motion.phase === "climbing") {
    return (
      mapYawFromInputDirection(motion.direction) ??
      mapYawFromQuaternion(orientation)
    )
  }
  if (
    motion.phase === "jumping" ||
    motion.phase === "falling" ||
    motion.phase === "swimming"
  ) {
    return (
      mapYawFromInputDirection(motion.direction) ??
      mapYawFromQuaternion(orientation)
    )
  }
  return mapYawFromQuaternion(orientation)
}
