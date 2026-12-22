import type { VoxelMaterialId } from "@modules/voxel"
import {
  DataTexture,
  LinearFilter,
  RGBAFormat,
  SRGBColorSpace,
} from "@workspace/three"

/** Material-specific surface grain. The underlying block/collision registry is unchanged. */
const SURFACES: Partial<
  Record<
    VoxelMaterialId,
    Readonly<{ grain: number; layers: number; veins: number; seam: number }>
  >
> = {
  "voxel-stone": { grain: 22, layers: 17, veins: 16, seam: 10 },
  "voxel-bedrock": { grain: 24, layers: 24, veins: 12, seam: 8 },
  "voxel-dirt": { grain: 32, layers: 8, veins: 5, seam: 6 },
  "voxel-grass": { grain: 24, layers: 7, veins: 4, seam: 3 },
  "voxel-sand": { grain: 17, layers: 5, veins: 3, seam: 3 },
  "voxel-mud": { grain: 18, layers: 10, veins: 5, seam: 3 },
  "voxel-wood": { grain: 10, layers: 25, veins: 5, seam: 6 },
  "voxel-platform": { grain: 5, layers: 6, veins: 1, seam: 20 },
}
export function sceneCreateVoxelSurface(id: VoxelMaterialId) {
  const profile = SURFACES[id]
  if (!profile) return null
  const size = 64
  const pixels = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const hash =
        (((Math.imul(x + 17, 374761393) ^ Math.imul(y + 41, 668265263)) >>> 0) %
          256) /
        255
      const broad =
        (1 + Math.sin(x * 0.18 + Math.cos(y * 0.12) * 2.1 + y * 0.35)) / 2
      const vein =
        Math.abs(Math.sin(y * 0.14 + x * 0.09 + Math.cos(x * 0.11) * 1.7)) <
        0.055
      const edge = Math.min(x, y, size - 1 - x, size - 1 - y)
      const v = Math.round(
        255 -
          profile.grain * hash -
          profile.layers * broad -
          (vein ? profile.veins : 0) -
          (edge === 0 ? profile.seam : 0)
      )
      pixels.set([v, v, v, 255], (y * size + x) * 4)
    }
  const texture = new DataTexture(pixels, size, size, RGBAFormat)
  texture.colorSpace = SRGBColorSpace
  texture.magFilter = LinearFilter
  texture.minFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}
