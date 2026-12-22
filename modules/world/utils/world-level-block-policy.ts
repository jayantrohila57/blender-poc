import { VOXEL_BLOCK, type VoxelBlockId } from "@modules/voxel"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

type BlockPolicy = Readonly<{
  blocks: readonly VoxelBlockId[]
  floor: VoxelBlockId
}>

let policy: { allowed: ReadonlySet<VoxelBlockId>; floor: VoxelBlockId } | null =
  null

export function worldSetLevelBlockPolicy(next: BlockPolicy | null): void {
  if (next && !next.blocks.includes(next.floor)) {
    throw new Error("Level floor block must be in the allowlist.")
  }
  policy = next
    ? { allowed: new Set([...next.blocks, VOXEL_BLOCK.AIR]), floor: next.floor }
    : null
}

export function worldLevelBlockAllowed(id: VoxelBlockId): boolean {
  return !policy || policy.allowed.has(id)
}

export function worldLevelFloorBlock(): VoxelBlockId | undefined {
  return policy?.floor
}

/** Validate all stored blocks, including unloaded chunks, before replacing a session. */
export function worldLevelAcceptsVolume(volume: WorldVoxelVolume): boolean {
  return [...volume.getStoredBlockCounts().keys()].every(worldLevelBlockAllowed)
}

/** Guard runtime mutations at the session boundary, while off-session builders stay unrestricted. */
export function worldGuardLevelVolume(
  volume: WorldVoxelVolume
): WorldVoxelVolume {
  if (!policy) return volume
  const { allowed } = policy
  return {
    ...volume,
    placeBlock(cell, blockId) {
      if (allowed.has(blockId)) volume.placeBlock(cell, blockId)
    },
    replaceBlock(cell, blockId) {
      return allowed.has(blockId)
        ? volume.replaceBlock(cell, blockId)
        : volume.getBlockId(cell)
    },
  }
}
