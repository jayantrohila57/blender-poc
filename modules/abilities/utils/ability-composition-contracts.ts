import type { AbilityCompositionContract } from "@modules/abilities/abilities.types"

/** Placeholder contracts for future combined elemental powers — not executable recipes. */
export const ABILITY_COMPOSITION_CONTRACTS: readonly AbilityCompositionContract[] =
  [
    {
      recipeId: "composed:fire-projectile",
      baseAbilityIds: ["dash"],
      deliveryTag: "projectile",
      effectTags: ["elemental", "harmful"],
      maxChainDepth: 2,
    },
    {
      recipeId: "composed:water-barrier",
      baseAbilityIds: ["shield"],
      deliveryTag: "aura",
      effectTags: ["elemental", "defense"],
      maxChainDepth: 2,
    },
  ]
