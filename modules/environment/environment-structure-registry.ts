import type { EnvironmentStructureTemplate } from "@modules/environment/environment-structure.types"
import { VOXEL_BLOCK } from "@modules/voxel"

const GRASS_OR_DIRT = [VOXEL_BLOCK.GRASS, VOXEL_BLOCK.DIRT, VOXEL_BLOCK.MUD]
const STONE_OR_SAND = [VOXEL_BLOCK.STONE, VOXEL_BLOCK.SAND, VOXEL_BLOCK.ICE]

export const ENVIRONMENT_STRUCTURE_TEMPLATES: readonly EnvironmentStructureTemplate[] =
  [
    {
      id: "tree-tall-oak",
      kind: "tree-tall",
      label: "Tall oak",
      placement: {
        allowedSurfaceBlocks: GRASS_OR_DIRT,
        minClearanceCellsAbove: 4,
        slopeMaxDelta: 1,
      },
      cells: [
        { dx: 0, dy: 0, dz: 0, blockId: VOXEL_BLOCK.WOOD },
        { dx: 0, dy: 1, dz: 0, blockId: VOXEL_BLOCK.WOOD },
        { dx: 0, dy: 2, dz: 0, blockId: VOXEL_BLOCK.WOOD },
        { dx: 0, dy: 3, dz: 0, blockId: VOXEL_BLOCK.LEAVES },
        { dx: 1, dy: 3, dz: 0, blockId: VOXEL_BLOCK.LEAVES },
        { dx: -1, dy: 3, dz: 0, blockId: VOXEL_BLOCK.LEAVES },
        { dx: 0, dy: 3, dz: 1, blockId: VOXEL_BLOCK.LEAVES },
        { dx: 0, dy: 3, dz: -1, blockId: VOXEL_BLOCK.LEAVES },
        { dx: 0, dy: 4, dz: 0, blockId: VOXEL_BLOCK.LEAVES },
      ],
    },
    {
      id: "tree-short",
      kind: "tree-short",
      label: "Short tree",
      placement: {
        allowedSurfaceBlocks: GRASS_OR_DIRT,
        minClearanceCellsAbove: 3,
        slopeMaxDelta: 1,
      },
      cells: [
        { dx: 0, dy: 0, dz: 0, blockId: VOXEL_BLOCK.WOOD },
        { dx: 0, dy: 1, dz: 0, blockId: VOXEL_BLOCK.WOOD },
        { dx: 0, dy: 2, dz: 0, blockId: VOXEL_BLOCK.LEAVES },
        { dx: 1, dy: 2, dz: 0, blockId: VOXEL_BLOCK.LEAVES },
        { dx: 0, dy: 2, dz: 1, blockId: VOXEL_BLOCK.LEAVES },
      ],
    },
    {
      id: "tree-palm",
      kind: "tree-palm",
      label: "Palm",
      placement: {
        allowedSurfaceBlocks: [
          VOXEL_BLOCK.GRASS,
          VOXEL_BLOCK.SAND,
          VOXEL_BLOCK.MUD,
        ],
        minClearanceCellsAbove: 4,
        slopeMaxDelta: 1,
      },
      cells: [
        { dx: 0, dy: 0, dz: 0, blockId: VOXEL_BLOCK.WOOD },
        { dx: 0, dy: 1, dz: 0, blockId: VOXEL_BLOCK.WOOD },
        { dx: 0, dy: 2, dz: 0, blockId: VOXEL_BLOCK.WOOD },
        { dx: 1, dy: 3, dz: 0, blockId: VOXEL_BLOCK.LEAVES },
        { dx: -1, dy: 3, dz: 0, blockId: VOXEL_BLOCK.LEAVES },
        { dx: 0, dy: 3, dz: 1, blockId: VOXEL_BLOCK.LEAVES },
        { dx: 0, dy: 3, dz: -1, blockId: VOXEL_BLOCK.LEAVES },
      ],
    },
    {
      id: "bush-small",
      kind: "bush",
      label: "Bush",
      placement: {
        allowedSurfaceBlocks: GRASS_OR_DIRT,
        minClearanceCellsAbove: 1,
        slopeMaxDelta: 2,
      },
      cells: [
        { dx: 0, dy: 0, dz: 0, blockId: VOXEL_BLOCK.LEAVES },
        { dx: 1, dy: 0, dz: 0, blockId: VOXEL_BLOCK.LEAVES },
        { dx: 0, dy: 0, dz: 1, blockId: VOXEL_BLOCK.LEAVES },
      ],
    },
    {
      id: "rock-small",
      kind: "rock",
      label: "Rock",
      placement: {
        allowedSurfaceBlocks: [...GRASS_OR_DIRT, ...STONE_OR_SAND],
        minClearanceCellsAbove: 0,
        slopeMaxDelta: 3,
      },
      cells: [{ dx: 0, dy: 0, dz: 0, blockId: VOXEL_BLOCK.STONE }],
    },
    {
      id: "boulder-large",
      kind: "boulder",
      label: "Boulder",
      placement: {
        allowedSurfaceBlocks: STONE_OR_SAND,
        minClearanceCellsAbove: 0,
        slopeMaxDelta: 2,
      },
      cells: [
        { dx: 0, dy: 0, dz: 0, blockId: VOXEL_BLOCK.STONE },
        { dx: 1, dy: 0, dz: 0, blockId: VOXEL_BLOCK.STONE },
        { dx: 0, dy: 0, dz: 1, blockId: VOXEL_BLOCK.STONE },
        { dx: 0, dy: 1, dz: 0, blockId: VOXEL_BLOCK.STONE },
      ],
    },
    {
      id: "fallen-tree",
      kind: "fallen-tree",
      label: "Fallen tree",
      placement: {
        allowedSurfaceBlocks: GRASS_OR_DIRT,
        minClearanceCellsAbove: 0,
        slopeMaxDelta: 1,
      },
      cells: [
        { dx: 0, dy: 0, dz: 0, blockId: VOXEL_BLOCK.WOOD },
        { dx: 1, dy: 0, dz: 0, blockId: VOXEL_BLOCK.WOOD },
        { dx: 2, dy: 0, dz: 0, blockId: VOXEL_BLOCK.WOOD },
      ],
    },
    {
      id: "flower-patch",
      kind: "flower-patch",
      label: "Flowers",
      placement: {
        allowedSurfaceBlocks: [VOXEL_BLOCK.GRASS],
        minClearanceCellsAbove: 0,
        slopeMaxDelta: 1,
      },
      cells: [
        { dx: 0, dy: 0, dz: 0, blockId: VOXEL_BLOCK.FLOWER },
        { dx: 1, dy: 0, dz: 0, blockId: VOXEL_BLOCK.FLOWER },
      ],
    },
    {
      id: "stalagmite",
      kind: "stalagmite",
      label: "Stalagmite",
      placement: {
        allowedSurfaceBlocks: [VOXEL_BLOCK.STONE, VOXEL_BLOCK.DIRT],
        minClearanceCellsAbove: 2,
        slopeMaxDelta: 2,
      },
      cells: [
        { dx: 0, dy: 0, dz: 0, blockId: VOXEL_BLOCK.STONE },
        { dx: 0, dy: 1, dz: 0, blockId: VOXEL_BLOCK.STONE },
      ],
    },
    {
      id: "dungeon-pillar",
      kind: "dungeon-pillar",
      label: "Dungeon pillar",
      placement: {
        allowedSurfaceBlocks: [VOXEL_BLOCK.STONE],
        minClearanceCellsAbove: 3,
        slopeMaxDelta: 0,
      },
      cells: [
        { dx: 0, dy: 0, dz: 0, blockId: VOXEL_BLOCK.STONE },
        { dx: 0, dy: 1, dz: 0, blockId: VOXEL_BLOCK.STONE },
        { dx: 0, dy: 2, dz: 0, blockId: VOXEL_BLOCK.STONE },
        { dx: 0, dy: 3, dz: 0, blockId: VOXEL_BLOCK.TORCH },
      ],
    },
  ]

export function environmentGetStructureTemplate(
  id: string
): EnvironmentStructureTemplate | undefined {
  return ENVIRONMENT_STRUCTURE_TEMPLATES.find((entry) => entry.id === id)
}
