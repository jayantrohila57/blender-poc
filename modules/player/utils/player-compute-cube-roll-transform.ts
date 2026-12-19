import type {
  PlayerOrientationQuaternion,
  PlayerPosition,
} from "@modules/player/player.types"
import { VOXEL_CUBE_BODY, type VoxelTileDelta } from "@modules/voxel"
import { Quaternion, Vector3 } from "@workspace/three"

const axis = new Vector3()
const rotation = new Quaternion()
const start = new Quaternion()
const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters

// The 24 cube symmetry quaternions only use these component magnitudes.
// Remove arithmetic error at a completed turn, never during animation.
function symmetryComponent(value: number) {
  const magnitude = Math.abs(value)
  if (magnitude < 1e-10) return 0
  if (Math.abs(magnitude - Math.SQRT1_2) < 1e-10)
    return Math.sign(value) * Math.SQRT1_2
  return Math.round(value * 2) / 2
}

// Every committed orientation is a cube symmetry. The pivot is always the
// leading lower *world* edge; searching transformed corners introduces drift.
export function playerComputeCubeRollTransform(
  anchor: PlayerPosition,
  orientation: PlayerOrientationQuaternion,
  delta: VoxelTileDelta,
  progress: number
) {
  const angle = (progress * Math.PI) / 2
  const sin = Math.sin(angle)
  const cos = Math.cos(angle)
  const travel = half * (1 + sin - cos)
  axis.set(delta.tileZ, 0, -delta.tileX)
  start.set(orientation.x, orientation.y, orientation.z, orientation.w)
  rotation.setFromAxisAngle(axis, angle).multiply(start).normalize()
  if (progress === 1) {
    rotation.set(
      symmetryComponent(rotation.x),
      symmetryComponent(rotation.y),
      symmetryComponent(rotation.z),
      symmetryComponent(rotation.w)
    )
  }
  return {
    position: {
      x: anchor.x + delta.tileX * travel,
      y: anchor.y + half * (sin + cos - 1),
      z: anchor.z + delta.tileZ * travel,
    },
    orientationQuaternion: {
      x: rotation.x,
      y: rotation.y,
      z: rotation.z,
      w: rotation.w,
    },
  }
}
