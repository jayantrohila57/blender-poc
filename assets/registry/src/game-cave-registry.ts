import { VOXEL_BLOCK } from "@modules/voxel"
import type {
  WorldFlatGroundProfile,
  WorldZoneDefinition,
} from "@modules/world"

const rect = (
  minTileX: number,
  maxTileX: number,
  minTileZ: number,
  maxTileZ: number,
  bevel = 0
) => ({ minTileX, maxTileX, minTileZ, maxTileZ, bevel })
const awakening = rect(-7, 7, -6, 6, 2)
const echo = rect(-36, -15, -30, -12, 3)
const inner = rect(8, 20, -6, 6, 2)
const reservoir = rect(-16, 6, 14, 33, 3)
const resolve = rect(10, 29, -31, -12, 3)
const shrine = rect(27, 39, -7, 7, 2)
const threshold = rect(40, 49, -4, 4)

export const AWAKENING_CAVE_GROUND = {
  bounds: rect(-50, 50, -40, 39),
  spawn: { tileX: 0, tileZ: 0 },
  destination: { tileX: 45, tileZ: 0 },
  block: VOXEL_BLOCK.STONE,
  chunkRadius: 2,
  spawnPad: {
    radius: 1,
    block: VOXEL_BLOCK.PLATFORM,
    centerBlock: VOXEL_BLOCK.BEDROCK,
  },
  authored: {
    rooms: [awakening, echo, inner, reservoir, resolve, shrine, threshold],
    passages: [
      rect(-17, -5, -4, -1),
      rect(-17, -13, -15, -2),
      rect(-18, 12, -22, -18),
      rect(14, 18, -14, -4),
      rect(5, 10, -2, 2),
      rect(19, 29, -2, 2),
      rect(-4, 0, 4, 16),
      rect(5, 34, 20, 24),
      rect(30, 34, 5, 23),
      rect(24, 32, -15, -10),
      rect(28, 32, -12, -5),
      rect(38, 41, -3, 3),
    ],
    pillars: [
      rect(-28, -27, -24, -23),
      rect(-20, -19, -18, -17),
      rect(18, 19, -25, -24),
      rect(24, 25, -18, -17),
      rect(-9, -8, 25, 26),
      rect(1, 2, 19, 20),
    ],
    gaps: [{ ...rect(-17, -13, -9, -9), depth: 10 }],
    wallBlock: VOXEL_BLOCK.BEDROCK,
    wallHeight: 2,
    gate: {
      bounds: rect(40, 40, -4, 4),
      height: 3,
      block: VOXEL_BLOCK.BEDROCK,
      requiredFlag: "story:awakening:revelation",
    },
  },
} as const satisfies WorldFlatGroundProfile

export const AWAKENING_CAVE_ZONES = [
  {
    id: "awakening-site",
    name: "Awakening Site",
    description: "Where your new life began.",
    bounds: awakening,
    color: "#92b8a5",
  },
  {
    id: "fissure",
    name: "Fissure",
    description: "A broken passage. Jump carefully, or find another route.",
    bounds: rect(-17, -13, -12, -5),
    color: "#db9585",
  },
  {
    id: "echo",
    name: "Echo Chamber",
    description: "A fragment of your soul resonates here.",
    bounds: echo,
    color: "#b3a4e8",
  },
  {
    id: "inner-hall",
    name: "Inner Hall",
    description: "Several passages meet here.",
    bounds: inner,
    color: "#b3b4aa",
  },
  {
    id: "silent-reservoir",
    name: "Silent Reservoir",
    description: "A still chamber carved by water long ago.",
    bounds: reservoir,
    color: "#8fcde7",
  },
  {
    id: "resolve",
    name: "Resolve Chamber",
    description: "A final fragment waits among the pillars.",
    bounds: resolve,
    color: "#b3a4e8",
  },
  {
    id: "gods-shrine",
    name: "God's Shrine",
    description: "Restore your connection to the World God Cube.",
    bounds: shrine,
    color: "#e5d5a4",
  },
  {
    id: "threshold",
    name: "The Threshold",
    description: "The world beyond remains unknown.",
    bounds: threshold,
    color: "#d8c299",
  },
] as const satisfies readonly WorldZoneDefinition[]
