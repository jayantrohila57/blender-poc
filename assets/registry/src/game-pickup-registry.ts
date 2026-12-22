import type { GameplayPickupDefinition } from "@modules/gameplay"

/** Registry of reusable restoration items; level placements refer to these definitions. */
export const GAME_PICKUP_REGISTRY = {
  vitality: {
    id: "vitality",
    label: "Vitality shard",
    pool: "hp",
    amount: 1,
    color: "#e8998e",
    shape: "cross",
  },
  stamina: {
    id: "stamina",
    label: "Stamina shard",
    pool: "ep",
    amount: 1,
    color: "#e7bd74",
    shape: "bolt",
  },
  mana: {
    id: "mana",
    label: "Mana shard",
    pool: "mp",
    amount: 1,
    color: "#8fcde7",
    shape: "gem",
  },
  soulEcho: {
    id: "soul-echo",
    label: "Soul fragment",
    pool: "xp",
    amount: 30,
    color: "#b3a4e8",
    shape: "soul",
  },
  soulResolve: {
    id: "soul-resolve",
    label: "Soul fragment",
    pool: "xp",
    amount: 35,
    color: "#b3a4e8",
    shape: "soul",
  },
} as const satisfies Record<string, GameplayPickupDefinition>
