import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import {
  VOXEL_FACE_NEGATIVE_X,
  VOXEL_FACE_NEGATIVE_Z,
  VOXEL_FACE_POSITIVE_X,
  VOXEL_FACE_POSITIVE_Z,
} from "@modules/voxel"

// Fixed 45° view: make the tie between equally projected axes explicit.
const steps = {
  up: VOXEL_FACE_NEGATIVE_Z,
  down: VOXEL_FACE_POSITIVE_Z,
  left: VOXEL_FACE_NEGATIVE_X,
  right: VOXEL_FACE_POSITIVE_X,
}

export function playerIsometricCardinalToTileDelta(
  direction: PlayerInputDirection
) {
  return steps[direction]
}
