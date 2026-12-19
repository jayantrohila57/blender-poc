import type { VoxelBlockId } from "@modules/voxel"

export type EnvironmentStructureKind =
  | "tree-tall"
  | "tree-short"
  | "tree-palm"
  | "bush"
  | "rock"
  | "boulder"
  | "fallen-tree"
  | "flower-patch"
  | "stalagmite"
  | "dungeon-pillar"

export type EnvironmentStructureCell = Readonly<{
  dx: number
  dy: number
  dz: number
  blockId: VoxelBlockId
}>

export type EnvironmentStructurePlacementRule = Readonly<{
  allowedSurfaceBlocks: readonly VoxelBlockId[]
  minClearanceCellsAbove: number
  slopeMaxDelta: number
}>

export type EnvironmentStructureTemplate = Readonly<{
  id: string
  kind: EnvironmentStructureKind
  label: string
  cells: readonly EnvironmentStructureCell[]
  placement: EnvironmentStructurePlacementRule
}>
