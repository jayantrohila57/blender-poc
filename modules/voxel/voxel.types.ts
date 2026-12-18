/** Integer tile index on the horizontal voxel grid (one cell = one unit cube). */
export type VoxelTileCoord = {
  tileX: number
  tileZ: number
}

/** World-space metres; Y is up. Cube bodies use centre at rest on the ground plane. */
export type VoxelWorldPosition = {
  x: number
  y: number
  z: number
}

/** One rook step on the tile grid (±1 on a single axis). */
export type VoxelTileDelta = VoxelTileCoord
