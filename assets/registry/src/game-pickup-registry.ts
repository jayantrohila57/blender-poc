import type { GameplayPickupDefinition } from "@modules/gameplay"

/** Registry of reusable restoration items; level placements refer to these definitions. */
export const GAME_PICKUP_REGISTRY = {
  vitality: {
    id: "vitality",
    label: "Vitality shard",
    pool: "hp",
    amount: 3,
    color: "#e8998e",
    shape: "cross",
  },
  stamina: {
    id: "stamina",
    label: "Stamina shard",
    pool: "ep",
    amount: 25,
    color: "#e7bd74",
    shape: "bolt",
  },
  mana: {
    id: "mana",
    label: "Mana shard",
    pool: "mp",
    amount: 15,
    color: "#8fcde7",
    shape: "gem",
  },
} as const satisfies Record<string, GameplayPickupDefinition>
