/** Column-major 4×4 instance matrix: uniform scale + translation (no rotation). */
export function worldWriteInstanceMatrix(
  centerX: number,
  centerY: number,
  centerZ: number,
  footprintMeters: number,
  target: Float32Array,
  matrixIndex: number
): void {
  const offset = matrixIndex * 16
  target.fill(0, offset, offset + 16)
  target[offset + 0] = footprintMeters
  target[offset + 5] = footprintMeters
  target[offset + 10] = footprintMeters
  target[offset + 12] = centerX
  target[offset + 13] = centerY
  target[offset + 14] = centerZ
  target[offset + 15] = 1
}
