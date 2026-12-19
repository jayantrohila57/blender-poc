/** Max horizontal tile distance for place / break / use. */
export const INTERACTIONS_RANGE_TILES = 3 as const

/** Blocks that cannot be removed by the player. */
export const INTERACTIONS_PROTECTED_BLOCKS = new Set<string>([
  "bedrock",
  "hazard",
  "destination",
  "checkpoint",
])
