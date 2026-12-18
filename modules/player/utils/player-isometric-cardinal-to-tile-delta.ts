import type { PlayerTilePosition } from "@modules/player/player.types"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import { SCENE_ISOMETRIC_CAMERA_RIG } from "@modules/scene/scene-isometric-camera.constants"
import { sceneComputeIsometricCameraPosition } from "@modules/scene/utils/scene-isometric-camera"
import { VOXEL_HORIZONTAL_FACE_DELTAS } from "@modules/voxel"

const ROOK_TILE_DELTAS = VOXEL_HORIZONTAL_FACE_DELTAS

function playerPickRookTileDelta(
  planarX: number,
  planarZ: number,
  options?: { perpendicularTo?: PlayerTilePosition }
): PlayerTilePosition {
  let best: PlayerTilePosition = { tileX: 0, tileZ: 1 }
  let bestDot = Number.NEGATIVE_INFINITY

  for (const delta of ROOK_TILE_DELTAS) {
    if (options?.perpendicularTo) {
      const perp =
        delta.tileX * options.perpendicularTo.tileX +
          delta.tileZ * options.perpendicularTo.tileZ ===
        0
      if (!perp) {
        continue
      }
    }

    const dot = planarX * delta.tileX + planarZ * delta.tileZ
    if (dot > bestDot) {
      bestDot = dot
      best = delta
    }
  }

  return best
}

type PlayerIsometricScreenAxes = {
  screenUpX: number
  screenUpZ: number
  screenRightX: number
  screenRightZ: number
}

export function playerComputeIsometricScreenAxesFromEyePosition(
  eyeX: number,
  eyeZ: number
): PlayerIsometricScreenAxes {
  const towardFocusX = -eyeX
  const towardFocusZ = -eyeZ
  const len = Math.hypot(towardFocusX, towardFocusZ) || 1
  const screenUpX = towardFocusX / len
  const screenUpZ = towardFocusZ / len
  // D key uses −right, where right = up × forward on the ground plane.
  const screenRightX = screenUpZ
  const screenRightZ = -screenUpX

  return { screenUpX, screenUpZ, screenRightX, screenRightZ }
}

/** Matches isometric camera: W = toward top of screen, D = toward right of screen. */
function playerComputeIsometricScreenAxes(): PlayerIsometricScreenAxes {
  const [eyeX, , eyeZ] = sceneComputeIsometricCameraPosition(
    SCENE_ISOMETRIC_CAMERA_RIG.distanceMeters,
    SCENE_ISOMETRIC_CAMERA_RIG.horizontalAngleRadians,
    SCENE_ISOMETRIC_CAMERA_RIG.elevationRadians
  )
  return playerComputeIsometricScreenAxesFromEyePosition(eyeX, eyeZ)
}

const isometricScreenAxes = playerComputeIsometricScreenAxes()

export const PLAYER_ISOMETRIC_ROOK_UP = playerPickRookTileDelta(
  isometricScreenAxes.screenUpX,
  isometricScreenAxes.screenUpZ
)

export const PLAYER_ISOMETRIC_ROOK_RIGHT = playerPickRookTileDelta(
  isometricScreenAxes.screenRightX,
  isometricScreenAxes.screenRightZ,
  { perpendicularTo: PLAYER_ISOMETRIC_ROOK_UP }
)

/** Screen WASD / arrows → one chess-rook step on the world grid (±X or ±Z only). */
export function playerIsometricCardinalToTileDelta(
  direction: PlayerInputDirection
): PlayerTilePosition {
  switch (direction) {
    case "up":
      return PLAYER_ISOMETRIC_ROOK_UP
    case "down":
      return {
        tileX: -PLAYER_ISOMETRIC_ROOK_UP.tileX,
        tileZ: -PLAYER_ISOMETRIC_ROOK_UP.tileZ,
      }
    case "right":
      return {
        tileX: -PLAYER_ISOMETRIC_ROOK_RIGHT.tileX,
        tileZ: -PLAYER_ISOMETRIC_ROOK_RIGHT.tileZ,
      }
    case "left":
      return PLAYER_ISOMETRIC_ROOK_RIGHT
  }
}

/** Unit world direction on XZ (same vector for tile step, roll, and pivot). */
export function playerTileDeltaToWorldDirection(delta: PlayerTilePosition): {
  x: number
  z: number
} {
  return { x: delta.tileX, z: delta.tileZ }
}
