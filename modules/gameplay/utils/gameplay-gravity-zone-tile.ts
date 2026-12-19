import { gameplaySetGravityScale } from "@modules/gameplay/utils/gameplay-gravity-zone"
import { PLAYER_MOTION_DEFAULTS } from "@modules/player/player-physics.constants"
import { usePlayerTuning } from "@modules/player/stores/player-store"
import { VOXEL_BLOCK, type VoxelBlockId } from "@modules/voxel"

export function gameplayApplyGravityZoneForFloor(floor: VoxelBlockId): void {
  const base = PLAYER_MOTION_DEFAULTS.gravity
  if (floor === VOXEL_BLOCK.STONE) {
    gameplaySetGravityScale(1.4)
    usePlayerTuning.setState({ gravity: base * 1.4 })
    return
  }
  if (floor === VOXEL_BLOCK.SAND) {
    gameplaySetGravityScale(0.6)
    usePlayerTuning.setState({ gravity: base * 0.6 })
    return
  }
  gameplaySetGravityScale(1)
  usePlayerTuning.setState({ gravity: base })
}
