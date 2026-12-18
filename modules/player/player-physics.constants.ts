import { PHYSICS_WORLD } from "@modules/physics"
import { VOXEL_BOUNDARY_PHYSICS, VOXEL_CUBE_BODY } from "@modules/voxel"

/** Rapier rigid-body tuning for the player cuboid (SI units). */
export const PLAYER_PHYSICS = {
  massKilograms: 1,
  /** Matches playfield surfaces unless overridden on the collider. */
  friction: VOXEL_BOUNDARY_PHYSICS.friction,
  restitution: VOXEL_BOUNDARY_PHYSICS.restitution,
  linearDamping: 0.4,
  angularDamping: 0.8,
  gravityMetersPerSecondSquared: PHYSICS_WORLD.gravityMetersPerSecondSquared,
  cuboidHalfExtentsMeters: [
    VOXEL_CUBE_BODY.cubeHalfExtentMeters,
    VOXEL_CUBE_BODY.cubeHalfExtentMeters,
    VOXEL_CUBE_BODY.cubeHalfExtentMeters,
  ] as const,
  /** Below this speed the cube is treated as resting for roll input. */
  restingLinearSpeedMetersPerSecond: 0.08,
  restingAngularSpeedRadiansPerSecond: 0.15,
  groundContactToleranceMeters: 0.002,
  /** Allowed lift of lowest corner above the ground while still considered supported. */
  groundContactMaxLiftMeters: 0.04,
  fallingVerticalSpeedMetersPerSecond: 0.12,
  /** Kinematic hold after each roll before dynamic handoff. */
  postRollSettlingPhysicsSteps: 4,
} as const
