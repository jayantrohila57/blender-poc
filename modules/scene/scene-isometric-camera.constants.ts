/** Isometric rig numbers only (no player imports — safe for player module). */
export const SCENE_ISOMETRIC_CAMERA_RIG = {
  distanceMeters: 40,
  elevationRadians: Math.atan(1 / Math.sqrt(2)),
  horizontalAngleRadians: Math.PI / 4,
} as const
