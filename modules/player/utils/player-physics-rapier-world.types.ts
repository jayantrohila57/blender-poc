import type { RapierRigidBody } from "@workspace/three"

/** Minimal Rapier world contact API used by player ground sampling (version-agnostic). */
export type PlayerPhysicsRapierContactWorld = Readonly<{
  contactPairsWith: (
    collider: ReturnType<RapierRigidBody["collider"]>,
    callback: (otherCollider: ReturnType<RapierRigidBody["collider"]>) => void
  ) => void
  contactPair: (
    collider1: ReturnType<RapierRigidBody["collider"]>,
    collider2: ReturnType<RapierRigidBody["collider"]>,
    callback: (
      manifold: Readonly<{ normal: () => Readonly<{ x: number; y: number }> }>,
      flipped: boolean
    ) => void
  ) => void
}>
