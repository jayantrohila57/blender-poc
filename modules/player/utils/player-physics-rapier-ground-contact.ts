import { PLAYER_PHYSICS } from "@modules/player/player-physics.constants"
import type { PlayerPhysicsRapierContactWorld } from "@modules/player/utils/player-physics-rapier-world.types"
import type { RapierRigidBody } from "@workspace/three"

export type PlayerRapierGroundContactSample = Readonly<{
  hasFloorSupport: boolean
  bestNormalY: number | null
}>

/**
 * Samples active Rapier contacts on the player cuboid for upward-facing floor support.
 * Walls and ceilings are rejected via `groundContactNormalMinUpComponent`.
 */
export function playerPhysicsSampleRapierFloorContact(
  world: PlayerPhysicsRapierContactWorld,
  body: RapierRigidBody
): PlayerRapierGroundContactSample {
  if (body.numColliders() <= 0) {
    return { hasFloorSupport: false, bestNormalY: null }
  }

  const collider = body.collider(0)
  let bestNormalY: number | null = null

  world.contactPairsWith(collider, (otherCollider) => {
    world.contactPair(collider, otherCollider, (manifold, flipped) => {
      const normal = manifold.normal()
      const normalY = flipped ? -normal.y : normal.y
      if (normalY < PLAYER_PHYSICS.groundContactNormalMinUpComponent) {
        return
      }
      if (bestNormalY === null || normalY > bestNormalY) {
        bestNormalY = normalY
      }
    })
  })

  return {
    hasFloorSupport: bestNormalY !== null,
    bestNormalY,
  }
}
