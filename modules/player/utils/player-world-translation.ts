import { usePlayerStore } from "@modules/player/stores/player-store"
import { voxelWorldToTilePosition } from "@modules/voxel"

export function playerApplyWorldTranslation(delta: {
  x: number
  y: number
  z: number
}): void {
  if (delta.x === 0 && delta.y === 0 && delta.z === 0) return
  usePlayerStore.setState((frame) => {
    const position = {
      x: frame.position.x + delta.x,
      y: frame.position.y + delta.y,
      z: frame.position.z + delta.z,
    }
    const tilePosition = voxelWorldToTilePosition(position)
    return { ...frame, position, tilePosition }
  })
}
