import type { EnvironmentBiomeId } from "@modules/environment"
import type { PlayerMovementState, PlayerTuning } from "@modules/player"
import type { VoxelBlockId } from "@modules/voxel"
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

/** Default sandbox exposes the existing registered capabilities. Future levels select subsets. */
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
} as const satisfies Record<string, GameLevelProfile>
