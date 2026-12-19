import { gameplaySetGravityScale } from "@modules/gameplay/utils/gameplay-gravity-zone"
import { gameplayApplyPlayerTuningFromAttributes } from "@modules/gameplay/utils/gameplay-player-tuning-sync"
import { VOXEL_BLOCK, type VoxelBlockId } from "@modules/voxel"

export function gameplayApplyGravityZoneForFloor(floor: VoxelBlockId): void {
  if (floor === VOXEL_BLOCK.STONE) {
    gameplaySetGravityScale(1.4)
    gameplayApplyPlayerTuningFromAttributes()
    return
  }
  if (floor === VOXEL_BLOCK.SAND) {
    gameplaySetGravityScale(0.6)
    gameplayApplyPlayerTuningFromAttributes()
    return
  }
  gameplaySetGravityScale(1)
  gameplayApplyPlayerTuningFromAttributes()
}
