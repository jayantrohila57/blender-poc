import type { EnvironmentBiomeId } from "@modules/environment"
import type { PlayerMovementState, PlayerTuning } from "@modules/player"
import { VOXEL_BLOCK, type VoxelBlockId } from "@modules/voxel"
import { GAME_CONTENT_REGISTRY } from "./game-content-registry"

/** Level authoring data; mandatory recovery/gravity states are not user-selectable abilities. */
export type GameLevelProfile = Readonly<{
  id: string
  label: string
  biome: EnvironmentBiomeId
  blocks: readonly VoxelBlockId[]
  movements: readonly PlayerMovementState[]
  abilities: readonly string[]
  attributes: Readonly<{ hp: number; ep: number; mp: number }>
  movementOverrides?: Partial<PlayerTuning>
}>

const { world, player } = GAME_CONTENT_REGISTRY

/** The free sandbox and an authored example of restricted level progression. */
export const GAME_LEVEL_REGISTRY = {
  sandbox: {
    id: "sandbox",
    label: "Sandbox",
    biome: "forest",
    blocks: Object.values(world.blocks).map((block) => block.id),
    movements: Object.keys(player.movements) as PlayerMovementState[],
    abilities: Object.keys(player.abilities),
    attributes: {
      hp: player.attributes.hp.max,
      ep: player.attributes.ep.max,
      mp: player.attributes.mp.max,
    },
  },
  "desert-training": {
    id: "desert-training",
    label: "Desert training",
    biome: "desert",
    blocks: [VOXEL_BLOCK.AIR, VOXEL_BLOCK.SAND, VOXEL_BLOCK.STONE],
    movements: ["rolling"],
    abilities: ["shield"],
    attributes: { hp: 6, ep: 60, mp: 25 },
    movementOverrides: { rollSpeed: 3, allowDrops: true },
  },
} as const satisfies Record<string, GameLevelProfile>

export function gameLevelById(id: string): GameLevelProfile | undefined {
  return Object.values(GAME_LEVEL_REGISTRY).find((level) => level.id === id)
}
