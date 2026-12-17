/** Game physics tuning (Rapier world lives in the scene; values are SI units). */
export const PHYSICS_WORLD = {
  gravityMetersPerSecondSquared: 9.81,
} as const

export const PLAYER_PHYSICS = {
  massKg: 1,
  friction: 1.1,
  restitution: 0.02,
  linearDamping: 0.35,
  angularDamping: 1.2,
  /** Continuous torque while tipping onto the next face. */
  rollTorqueNewtonMeters: 3.2,
  /** Opposes angular velocity when finishing a roll. */
  brakeTorqueGain: 2.8,
  brakeAngularDamping: 4.5,
  brakeLinearDamping: 1.5,
  targetRollRadians: Math.PI / 2,
  rollCompletionRadians: (Math.PI / 2) * 0.94,
  settleAngularSpeedRadiansPerSecond: 0.35,
  settleLinearSpeedMetersPerSecond: 0.25,
  maxGroundCenterHeightMeters: 0.85,
  minGroundCenterHeightMeters: 0.35,
} as const

export const WORLD_PHYSICS_GROUND = {
  colliderHalfThicknessMeters: 0.05,
} as const
