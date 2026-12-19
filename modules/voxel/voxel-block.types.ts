import type { VoxelTileDelta } from "@modules/voxel/voxel.types"
import type { VoxelBlockId } from "@modules/voxel/voxel-block-id.types"
import type { VoxelMaterialId } from "@modules/voxel/voxel-material-id.types"

export type VoxelBlockVisualProperties = {
  materialId: VoxelMaterialId
  /** Per-block opacity override; null uses material default. */
  opacity: number | null
}

export type VoxelBlockPhysicalProperties = {
  solid: boolean
  collision: boolean
  /** kg/m³; null when not applicable (e.g. air). */
  densityKgPerCubicMeter: number | null
  /** Surface friction coefficient; null when collision is disabled. */
  friction: number | null
}

export type VoxelBlockBehaviourProperties = {
  /** Relative hit tolerance before break (higher = tougher). */
  durability: number
  /** Relative burn susceptibility in [0, 1]. */
  flammability: number
}

export type VoxelBlockGameplayProperties = {
  breakable: boolean
  interactive: boolean
  slippery: boolean
  /** Movement speed multiplier; 1 is normal speed. */
  speedFactor: number
  damage: number
  water: boolean
  buoyancy: number
  /** Horizontal flow step, or null for no horizontal displacement. */
  current: VoxelTileDelta | null
}

export type VoxelBlockDefinition = {
  id: VoxelBlockId
  displayName: string
  visual: VoxelBlockVisualProperties
  physical: VoxelBlockPhysicalProperties
  behaviour: VoxelBlockBehaviourProperties
  gameplay: VoxelBlockGameplayProperties
}
