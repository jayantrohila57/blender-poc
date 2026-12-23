import type {
  EnvironmentDecorationKind,
  EnvironmentDecorationPlacement,
  EnvironmentLightShaft,
} from "@modules/environment"
import { VOXEL_BLOCK, type VoxelBlockId } from "@modules/voxel"
import type {
  WorldFlatGroundProfile,
  WorldZoneDefinition,
} from "@modules/world"

import { AWAKENING_STORY } from "./game-encounter-registry"

const rect = (
  minTileX: number,
  maxTileX: number,
  minTileZ: number,
  maxTileZ: number
) => ({ minTileX, maxTileX, minTileZ, maxTileZ })
const pocket = (
  x: number,
  z: number,
  rx: number,
  rz: number,
  roughness = 0.15
) => ({ x, z, rx, rz, roughness })
const tunnel = (radius: number, ...points: readonly [number, number][]) => ({
  radius,
  points: points.map(([x, z]) => ({ x, z })),
})
const rock = (
  x: number,
  z: number,
  radius: number,
  height: number,
  block?: VoxelBlockId
) => ({ x, z, radius, height, block })
const surface = (
  block: VoxelBlockId,
  x: number,
  z: number,
  rx: number,
  rz: number
) => ({ ...pocket(x, z, rx, rz), block })
const crystal = VOXEL_BLOCK.GLASS

export const AWAKENING_CAVE_GROUND = {
  bounds: rect(-145, 65, -120, 120),
  spawn: { tileX: 0, tileZ: 0 },
  destination: { tileX: 45, tileZ: 0 },
  block: VOXEL_BLOCK.STONE,
  chunkRadius: 1,
  spawnPad: {
    radius: 1,
    block: VOXEL_BLOCK.PLATFORM,
    centerBlock: VOXEL_BLOCK.BEDROCK,
  },
  authored: {
    rooms: [rect(39, 49, -4, 4)],
    passages: [],
    pockets: [
      pocket(0, 0, 17, 13),
      pocket(-35, -13, 17, 12),
      pocket(-75, -25, 23, 16),
      pocket(-98, -55, 24, 25),
      pocket(-49, -78, 23, 14),
      pocket(10, -81, 25, 22),
      pocket(15, -38, 18, 16),
      pocket(14, 0, 13, 10),
      pocket(-43, 27, 19, 18),
      pocket(-68, 64, 30, 28),
      pocket(-28, 82, 23, 14),
      pocket(12, 55, 23, 17),
      pocket(27, 19, 13, 12),
      pocket(32, 0, 8, 7, 0.08),
    ],
    tunnels: [
      tunnel(
        4,
        [0, 0],
        [-18, -5],
        [-35, -13],
        [-57, -10],
        [-75, -25],
        [-88, -42],
        [-98, -55]
      ),
      tunnel(5, [-98, -55], [-76, -72], [-49, -78], [-25, -87], [10, -81]),
      tunnel(4, [10, -81], [28, -60], [15, -38], [12, -17], [14, 0]),
      tunnel(4, [0, 0], [-11, 15], [-30, 17], [-43, 27], [-61, 42], [-68, 64]),
      tunnel(
        5,
        [-68, 64],
        [-50, 82],
        [-28, 82],
        [-6, 70],
        [12, 55],
        [27, 37],
        [27, 19],
        [32, 0]
      ),
      tunnel(4, [-35, -13], [-44, 3], [-43, 27]),
      tunnel(3, [-49, -78], [-35, -56], [-6, -45], [15, -38]),
      tunnel(3, [14, 0], [23, 9], [27, 19]),
      tunnel(3, [32, 0], [39, 0], [45, 0]),
    ],
    naturalWalls: true,
    foundation: {
      bounds: rect(-145, 65, -120, 120),
      depth: 12,
      block: VOXEL_BLOCK.BEDROCK,
    },
    wallBlock: VOXEL_BLOCK.BEDROCK,
    wallHeight: 2,
    surfaces: [
      surface(VOXEL_BLOCK.DIRT, -32, -13, 13, 9),
      surface(VOXEL_BLOCK.SAND, -98, -55, 18, 20),
      surface(VOXEL_BLOCK.MUD, -68, 64, 27, 25),
      surface(VOXEL_BLOCK.GRASS, -66, 59, 16, 16),
      surface(VOXEL_BLOCK.GRASS, -48, 76, 12, 7),
      surface(VOXEL_BLOCK.DIRT, 9, -83, 20, 18),
      surface(VOXEL_BLOCK.SAND, 14, 53, 17, 12),
    ],
    pools: [
      { ...pocket(-71, 65, 12, 15, 0.22), depth: 12, block: VOXEL_BLOCK.WATER },
      { ...pocket(-59, 47, 4, 5), depth: 12, block: VOXEL_BLOCK.WATER },
      { ...pocket(-20, 83, 6, 4), depth: 12, block: VOXEL_BLOCK.WATER },
    ],
    rocks: [
      rock(-10, 8, 2, 3),
      rock(8, -8, 2, 3),
      rock(-7, -8, 1.5, 2),
      rock(12, 7, 2, 2),
      rock(-37, -18, 4, 4),
      rock(-29, -7, 2, 3),
      rock(-66, -27, 4, 4),
      rock(-81, -16, 3, 3),
      rock(-103, -48, 3, 5, crystal),
      rock(-112, -62, 3, 4, crystal),
      rock(-91, -65, 2.5, 5, crystal),
      rock(-85, -44, 2, 3, crystal),
      rock(-105, -71, 2, 4, crystal),
      rock(-92, -40, 2, 2),
      rock(-55, -81, 3, 4),
      rock(-42, -71, 2, 3),
      rock(-23, -85, 2, 3),
      rock(0, -87, 4, 5),
      rock(20, -91, 3, 4),
      rock(25, -70, 3, 4),
      rock(4, -67, 2, 3),
      rock(8, -41, 3, 4),
      rock(24, -35, 2, 3),
      rock(10, -30, 2, 3),
      rock(-44, 20, 4, 4),
      rock(-53, 33, 3, 4),
      rock(-35, 37, 3, 3),
      rock(-85, 61, 3, 4),
      rock(-57, 60, 2, 3),
      rock(-75, 83, 3, 4),
      rock(-38, 86, 3, 3),
      rock(-8, 74, 2, 3),
      rock(8, 49, 2, 4),
      rock(21, 60, 4, 4),
      rock(28, 23, 2, 3),
      rock(28, -4, 1.5, 2),
      rock(34, 5, 1.5, 2),
    ],
    gaps: [{ ...rect(-58, -57, -16, -7), depth: 12 }],
    gate: {
      bounds: rect(40, 40, -4, 4),
      height: 3,
      block: VOXEL_BLOCK.BEDROCK,
      requiredFlag: AWAKENING_STORY.revelation,
    },
  },
} as const satisfies WorldFlatGroundProfile

export const AWAKENING_CAVE_ZONES = [
  {
    id: "awakening-site",
    name: "The Awakening",
    description: "Your first breath in the depths.",
    bounds: rect(-16, 16, -12, 12),
    color: "#b6b6aa",
  },
  {
    id: "fissure",
    name: "Broken Ravine",
    description:
      "Jagged rock and a deep split in the earth. Jump or explore around it.",
    bounds: rect(-79, -50, -34, -6),
    color: "#ad9b87",
  },
  {
    id: "echo",
    name: "Crystal Hollow",
    description:
      "Pale crystals grow deep in the rock. A soul fragment glimmers here.",
    bounds: rect(-123, -77, -80, -36),
    color: "#9dc6e1",
  },
  {
    id: "inner-hall",
    name: "Stone Labyrinth",
    description: "Winding passages and towering stone formations.",
    bounds: rect(-66, 32, -100, -24),
    color: "#a3a9b6",
  },
  {
    id: "resolve",
    name: "Ancient Fault",
    description: "A restless fault line leads to another fragment.",
    bounds: rect(-12, 34, -104, -65),
    color: "#c4aaa2",
    priority: 1,
  },
  {
    id: "silent-reservoir",
    name: "Underground Lake",
    description: "Water and moss fill this quiet cavern. Keep to the banks.",
    bounds: rect(-99, -39, 37, 92),
    color: "#83b5b0",
  },
  {
    id: "limestone",
    name: "Limestone Grotto",
    description:
      "Mineral deposits and natural pillars reveal a second way back.",
    bounds: rect(-36, 35, 42, 97),
    color: "#c9bea7",
  },
  {
    id: "gods-shrine",
    name: "Divine Shrine",
    description: "Restore your connection to the World God Cube.",
    bounds: rect(25, 39, -7, 7),
    color: "#e5d5a4",
    priority: 2,
  },
  {
    id: "threshold",
    name: "The Exit",
    description: "A faint light marks the way out.",
    bounds: rect(40, 49, -4, 4),
    color: "#d8c299",
  },
] as const satisfies readonly WorldZoneDefinition[]

// Small reusable nature props dot each habitat. They are filtered against real walkable tiles at render time.
function scatter(
  kind: EnvironmentDecorationKind,
  x: number,
  z: number,
  rx: number,
  rz: number,
  count: number,
  seed: number
): EnvironmentDecorationPlacement[] {
  const placements: EnvironmentDecorationPlacement[] = []
  for (let i = 0; i < count; i++) {
    const hash = (v: number) =>
      ((Math.imul(v + seed, 374761393) ^ Math.imul(v + 11, 668265263)) >>> 0) /
      4294967295
    const angle = hash(i * 2) * Math.PI * 2
    const radial = Math.sqrt(hash(i * 2 + 1))
    placements.push({
      id: `cave-${kind}-${seed}-${i}`,
      kind,
      tile: {
        tileX: Math.round(x + Math.cos(angle) * radial * rx),
        tileZ: Math.round(z + Math.sin(angle) * radial * rz),
      },
      scale: 0.7 + hash(i + 200) * 0.6,
    })
  }
  return placements
}
export const AWAKENING_CAVE_DECORATIONS = [
  ...scatter("gravel", 0, 0, 14, 11, 26, 1),
  ...scatter("gravel", -35, -13, 15, 10, 38, 2),
  ...scatter("gravel", -75, -25, 22, 15, 30, 3),
  ...scatter("crystal", -98, -55, 22, 22, 55, 4),
  ...scatter("crystal", -49, -78, 20, 12, 18, 5),
  ...scatter("fossil", 10, -81, 22, 17, 30, 6),
  ...scatter("gravel", 10, -81, 22, 17, 35, 7),
  ...scatter("moss", -68, 64, 28, 24, 70, 8),
  ...scatter("fungus", -68, 64, 27, 25, 55, 9),
  ...scatter("moss", -43, 27, 16, 15, 30, 10),
  ...scatter("fungus", -59, 47, 11, 10, 24, 11),
  ...scatter("flowstone", 12, 55, 20, 14, 38, 12),
  ...scatter("flowstone", -28, 82, 20, 12, 25, 13),
  ...scatter("gravel", 27, 19, 10, 10, 16, 14),
] as const satisfies readonly EnvironmentDecorationPlacement[]

/** Sunlight leaks through cracks overhead; the sources are fixed to the cave, not the player. */
export const AWAKENING_CAVE_LIGHT_SHAFTS = [
  {
    id: "awakening-fissure-light",
    tile: { tileX: 3, tileZ: -4 },
    height: 13,
    offset: [-7, 4],
    radius: 3.2,
    color: "#f5e7bb",
    intensity: 190,
  },
  {
    id: "awakening-west-light",
    tile: { tileX: -8, tileZ: 5 },
    height: 14,
    offset: [-7, 4],
    radius: 2.8,
    color: "#d6e5ed",
    intensity: 145,
  },
  {
    id: "inner-passage-light",
    tile: { tileX: 14, tileZ: 1 },
    height: 12,
    offset: [-6, 3],
    radius: 2.4,
    color: "#e8ddbc",
    intensity: 140,
  },
  {
    id: "winding-rock-light",
    tile: { tileX: -33, tileZ: -13 },
    height: 15,
    offset: [-8, 4],
    radius: 3,
    color: "#dad9c9",
    intensity: 185,
  },
  {
    id: "ravine-light",
    tile: { tileX: -76, tileZ: -24 },
    height: 16,
    offset: [-9, 5],
    radius: 3.8,
    color: "#f3deb6",
    intensity: 240,
  },
  {
    id: "crystal-light",
    tile: { tileX: -98, tileZ: -56 },
    height: 15,
    offset: [-8, 5],
    radius: 3.3,
    color: "#c6e6f5",
    intensity: 220,
  },
  {
    id: "labyrinth-light",
    tile: { tileX: -49, tileZ: -78 },
    height: 14,
    offset: [-7, 4],
    radius: 2.8,
    color: "#d5dbe8",
    intensity: 170,
  },
  {
    id: "ancient-fault-light",
    tile: { tileX: 10, tileZ: -79 },
    height: 16,
    offset: [-9, 5],
    radius: 3.8,
    color: "#f4e3c9",
    intensity: 240,
  },
  {
    id: "fault-return-light",
    tile: { tileX: 15, tileZ: -38 },
    height: 14,
    offset: [-7, 4],
    radius: 2.7,
    color: "#d8e0e8",
    intensity: 180,
  },
  {
    id: "lake-passage-light",
    tile: { tileX: -43, tileZ: 26 },
    height: 13,
    offset: [-7, 4],
    radius: 3,
    color: "#e1e8d1",
    intensity: 170,
  },
  {
    id: "lake-bank-light",
    tile: { tileX: -53, tileZ: 68 },
    height: 16,
    offset: [-9, 5],
    radius: 4,
    color: "#e2eee3",
    intensity: 245,
  },
  {
    id: "limestone-light",
    tile: { tileX: 12, tileZ: 55 },
    height: 15,
    offset: [-8, 5],
    radius: 3.4,
    color: "#f4e3c7",
    intensity: 215,
  },
  {
    id: "shrine-light",
    tile: { tileX: 33, tileZ: -1 },
    height: 12,
    offset: [-6, 3],
    radius: 2.7,
    color: "#f5e3ae",
    intensity: 180,
  },
  {
    id: "exit-light",
    tile: { tileX: 45, tileZ: 0 },
    height: 11,
    offset: [-6, 3],
    radius: 2.5,
    color: "#fff1ce",
    intensity: 180,
  },
] as const satisfies readonly EnvironmentLightShaft[]
