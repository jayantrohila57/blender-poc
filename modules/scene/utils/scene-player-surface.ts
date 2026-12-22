import {
  DataTexture,
  LinearFilter,
  RGBAFormat,
  SRGBColorSpace,
} from "@workspace/three"

/** Small deterministic mineral texture. Visual only: physics retains its unit cube. */
export const SCENE_PLAYER_SURFACE = {
  resolution: 64,
  grain: 9,
  seam: 28,
} as const

export function sceneCreatePlayerSurface() {
  const { resolution, grain, seam } = SCENE_PLAYER_SURFACE
  const data = new Uint8Array(resolution * resolution * 4)
  for (let y = 0; y < resolution; y++)
    for (let x = 0; x < resolution; x++) {
      const noise =
        ((Math.imul(x + 11, 374761393) ^ Math.imul(y + 19, 668265263)) >>> 0) %
        grain
      const edge = Math.min(x, y, resolution - 1 - x, resolution - 1 - y)
      const mineral = Math.round(
        (9 * (1 + Math.sin(x * 0.12 + Math.cos(y * 0.19) * 1.1 + y * 0.11))) / 2
      )
      const bevel = [seam, 9, 2][edge] ?? 0
      const inset = edge === 5 ? 9 : 0
      const value = 255 - noise - mineral - bevel - inset
      const index = (y * resolution + x) * 4
      data.set([value, value, value, 255], index)
    }
  const texture = new DataTexture(data, resolution, resolution, RGBAFormat)
  texture.colorSpace = SRGBColorSpace
  texture.magFilter = LinearFilter
  texture.minFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}
