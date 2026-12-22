import type {
  GameplayDialogue,
  GameplayObjectiveDefinition,
} from "@modules/gameplay"
import { VOXEL_BLOCK, type VoxelBlockId } from "@modules/voxel"
import type {
  WorldFlatGroundProfile,
  WorldZoneDefinition,
} from "@modules/world"

const rect = (
  minTileX: number,
  maxTileX: number,
  minTileZ: number,
  maxTileZ: number
) => ({ minTileX, maxTileX, minTileZ, maxTileZ })
const patch = (
  block: VoxelBlockId,
  minY: number,
  maxY: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
) => ({ block, minY, maxY, bounds: rect(minX, maxX, minZ, maxZ) })

export const FIRST_VALLEY_REVELATION = "story:valley:revelation"

export const FIRST_VALLEY_GROUND = {
  bounds: rect(-1000, 999, -1000, 999),
  spawn: { tileX: 50, tileZ: 0 },
  destination: { tileX: 128, tileZ: 0 },
  block: VOXEL_BLOCK.GRASS,
  chunkRadius: 2,
  spawnPad: {
    radius: 1,
    block: VOXEL_BLOCK.STONE,
    centerBlock: VOXEL_BLOCK.BEDROCK,
  },
  terrain: [
    // Sand banks and a mud basin alter real roll speed.
    patch(VOXEL_BLOCK.SAND, -1, -1, 93, 103, -40, 40),
    patch(VOXEL_BLOCK.MUD, -1, -1, 78, 89, -14, -3),
    // Low broken ridges leave alternative paths around each side.
    patch(VOXEL_BLOCK.STONE, 0, 1, 64, 66, -9, -3),
    patch(VOXEL_BLOCK.STONE, 0, 1, 64, 66, 3, 9),
    patch(VOXEL_BLOCK.STONE, 0, 0, 81, 82, 8, 12),
    patch(VOXEL_BLOCK.STONE, 0, 1, 86, 88, 10, 13),
    // Water is not solid; the deep channel makes missed crossings recoverable by death.
    patch(VOXEL_BLOCK.WATER, -12, -1, 96, 100, -40, 40),
    patch(VOXEL_BLOCK.BEDROCK, -13, -13, 96, 100, -40, 40),
    patch(VOXEL_BLOCK.WOOD, -1, -1, 96, 100, -10, -8),
    ...[96, 98, 100].map((x) => patch(VOXEL_BLOCK.STONE, -1, -1, x, x, 8, 10)),
    // Real forest obstructions, spaced so no route is sealed off.
    ...[
      [107, -6],
      [111, 5],
      [114, -3],
      [117, 8],
      [105, 12],
      [118, -10],
    ].flatMap(([x = 0, z = 0]) => [
      patch(VOXEL_BLOCK.WOOD, 0, 2, x, x, z, z),
      patch(VOXEL_BLOCK.LEAVES, 3, 3, x - 1, x + 1, z - 1, z + 1),
    ]),
  ],
} as const satisfies WorldFlatGroundProfile

export const FIRST_VALLEY_ZONES = [
  {
    id: "valley-mouth",
    name: "Cave Mouth",
    description: "For the first time, you see the sky.",
    bounds: rect(46, 55, -5, 5),
    color: "#d8c299",
  },
  {
    id: "valley-meadow",
    name: "Open Meadow",
    description: "Seek soul fragments among the broken stone ridges.",
    bounds: rect(65, 76, -20, 20),
    color: "#92b8a5",
  },
  {
    id: "valley-marsh",
    name: "Mud Flats",
    description:
      "Soft ground slows your roll. Find a path around it or push through.",
    bounds: rect(78, 89, -14, -3),
    color: "#ad987a",
  },
  {
    id: "valley-river",
    name: "Silver River",
    description:
      "A bridge lies to the north; stepping stones lie to the south.",
    bounds: rect(93, 103, -40, 40),
    color: "#8fcde7",
  },
  {
    id: "valley-grove",
    name: "Whispering Grove",
    description: "Explore the trees and search for the remaining fragments.",
    bounds: rect(104, 120, -18, 18),
    color: "#92b8a5",
  },
  {
    id: "valley-clearing",
    name: "Quiet Clearing",
    description:
      "Reach Level 3, speak to the World God Cube, and visit the landmark.",
    bounds: rect(122, 134, -6, 6),
    color: "#d8c299",
  },
] as const satisfies readonly WorldZoneDefinition[]

export const FIRST_VALLEY_DIALOGUES = [
  {
    minimumLevel: 3,
    flag: FIRST_VALLEY_REVELATION,
    lines: [
      "You crossed the valley and gathered strength without my guidance.",
      "The fragments are not merely energy. They are traces of the world that remember your arrival. Find more of them to understand your purpose.",
      "You have learned to find your own path. Visit the landmark in this clearing. Rest, and carry your questions onward.",
    ],
  },
] as const satisfies readonly GameplayDialogue[]

export const FIRST_VALLEY_OBJECTIVE = {
  id: "valley-landmark",
  kind: "reach_tile",
  title:
    "Reach Level 3, speak to the World God Cube, and visit the clearing landmark",
  tile: FIRST_VALLEY_GROUND.destination,
  requiredFlag: FIRST_VALLEY_REVELATION,
} as const satisfies GameplayObjectiveDefinition
