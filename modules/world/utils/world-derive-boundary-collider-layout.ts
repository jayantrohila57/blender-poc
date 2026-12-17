import { WORLD_LAYOUT } from "@modules/world/world.constants"
import { WORLD_BOUNDARY_PHYSICS } from "@modules/world/world-boundary.constants"
import { WORLD_GRID_UNIT } from "@modules/world/world-grid.constants"

export type WorldBoundaryWallCollider = {
  args: [number, number, number]
  position: [number, number, number]
}

export type WorldBoundaryColliderLayout = {
  ground: {
    args: [number, number, number]
    position: [number, number, number]
  }
  walls: WorldBoundaryWallCollider[]
}

/** Fixed cuboids slightly outside the playable footprint (matches tile bounds). */
export function worldDeriveBoundaryColliderLayout(
  widthMeters = WORLD_LAYOUT.widthMeters,
  depthMeters = WORLD_LAYOUT.depthMeters,
  cubeFootprintMeters = WORLD_GRID_UNIT.cubeFootprintMeters
): WorldBoundaryColliderLayout {
  const halfWidth = widthMeters / 2
  const halfDepth = depthMeters / 2
  const cubeHalf = cubeFootprintMeters / 2
  const wallT = WORLD_BOUNDARY_PHYSICS.wallHalfThicknessMeters
  const wallY = WORLD_BOUNDARY_PHYSICS.wallHalfHeightMeters
  const groundT = WORLD_BOUNDARY_PHYSICS.groundHalfThicknessMeters

  const playableHalfX = halfWidth - cubeHalf
  const playableHalfZ = halfDepth - cubeHalf
  const wallSpanZ = playableHalfZ + wallT
  const wallSpanX = playableHalfX + wallT

  return {
    ground: {
      args: [halfWidth, groundT, halfDepth],
      position: [0, -groundT, 0],
    },
    walls: [
      {
        args: [wallT, wallY, wallSpanZ],
        position: [-(playableHalfX + wallT), wallY, 0],
      },
      {
        args: [wallT, wallY, wallSpanZ],
        position: [playableHalfX + wallT, wallY, 0],
      },
      {
        args: [wallSpanX, wallY, wallT],
        position: [0, wallY, -(playableHalfZ + wallT)],
      },
      {
        args: [wallSpanX, wallY, wallT],
        position: [0, wallY, playableHalfZ + wallT],
      },
    ],
  }
}
