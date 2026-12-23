import type { SceneChunkMesh } from "@modules/scene/utils/scene-chunk.types"
import { sceneIsSpringFloorFace } from "@modules/scene/utils/scene-voxel-rendering"
import type { VoxelMaterialId } from "@modules/voxel"
import {
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  LinearFilter,
  RepeatWrapping,
  RGBAFormat,
  SRGBColorSpace,
} from "@workspace/three"

/** Render-only geology. The physical voxel surface and support heights never change. */
const CAVE_TINTS: Partial<Record<VoxelMaterialId, string>> = {
  "voxel-stone": "#8f8b83",
  "voxel-bedrock": "#747474",
  "voxel-sand": "#9b9182",
  "voxel-dirt": "#786a5d",
  "voxel-mud": "#59574d",
  "voxel-grass": "#64775d",
}
export function sceneCaveTint(id: VoxelMaterialId) {
  return CAVE_TINTS[id]
}
export function sceneCaveIsRock(id: VoxelMaterialId) {
  return id === "voxel-stone" || id === "voxel-bedrock"
}

function hash(x: number, y: number, seed = 0) {
  let n =
    Math.imul(x + seed * 131, 374761393) ^ Math.imul(y + seed * 71, 668265263)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295
}
function mix(a: number, b: number, t: number) {
  return a + (b - a) * t
}
function noise(x: number, y: number, period: number, seed: number) {
  const ix = Math.floor(x),
    iy = Math.floor(y),
    dx = x - ix,
    dy = y - iy
  const u = dx * dx * (3 - 2 * dx),
    v = dy * dy * (3 - 2 * dy)
  const wrap = (n: number) => ((n % period) + period) % period
  return mix(
    mix(hash(wrap(ix), wrap(iy), seed), hash(wrap(ix + 1), wrap(iy), seed), u),
    mix(
      hash(wrap(ix), wrap(iy + 1), seed),
      hash(wrap(ix + 1), wrap(iy + 1), seed),
      u
    ),
    v
  )
}

/** Seamless mineral strata, porous grain and fracture patches, not a repeated per-cube pattern. */
export function sceneCreateCaveSurface(id: VoxelMaterialId) {
  if (!sceneCaveTint(id)) return null
  const size = 128,
    pixels = new Uint8Array(size * size * 4)
  const seed = [...id].reduce((a, b) => a + b.charCodeAt(0), 0)
  const stone = sceneCaveIsRock(id)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = x / size,
        v = y / size
      const broad = noise(u * 4, v * 4, 4, seed)
      const mottled = noise(u * 13, v * 13, 13, seed + 3)
      const fine = noise(u * 37, v * 37, 37, seed + 7)
      const grain = hash(x, y, seed + 12)
      const strata =
        (1 + Math.sin((v * 9 + broad * 0.95 + mottled * 0.16) * Math.PI * 2)) /
        2
      const seam = stone ? Math.exp(-(((mottled - 0.46) * 33) ** 2)) * 19 : 0
      const shade = Math.round(
        157 +
          broad * 41 +
          mottled * 29 +
          fine * 16 +
          grain * 9 +
          (stone ? strata * 9 : 0) -
          seam
      )
      pixels.set([shade, shade, shade, 255], (y * size + x) * 4)
    }
  const texture = new DataTexture(pixels, size, size, RGBAFormat)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}

type Point = readonly [number, number, number]
function mineralVariation(p: Point) {
  const [x, y, z] = p
  return (
    0.85 +
    0.13 * noise(x * 0.19 + z * 0.07, z * 0.22 + y * 0.08, 43, 5) +
    0.08 * noise(x * 0.8 + y * 0.27, z * 0.7, 67, 17)
  )
}
function weatheredPoint(p: Point): Point {
  const [x, y, z] = p
  if (y <= 0) return p
  const j = Math.min(1, y)
  const a = noise(x * 0.47 + y * 0.33, z * 0.53, 97, 41) - 0.5
  const b = noise(z * 0.41 + y * 0.4, x * 0.48, 89, 47) - 0.5
  const c = noise(x * 0.42 + z * 0.21, y * 0.62, 79, 53) - 0.5
  return [x + a * 0.64 * j, y + c * 0.48 * j, z + b * 0.64 * j]
}
function planarUv(p: Point, normal: Point): readonly [number, number] {
  if (normal[1]) return [p[0] / 5, p[2] / 5]
  if (normal[0]) return [p[2] / 5, p[1] / 5]
  return [p[0] / 5, p[1] / 5]
}

function triple(array: ArrayLike<number>, offset: number): Point {
  return [array[offset] ?? 0, array[offset + 1] ?? 0, array[offset + 2] ?? 0]
}
/** Continuous world-space UVs and gently fractured, shared rock corners.
 * Raised exposed rock faces receive a central facet; floor cells remain flat. */
export function sceneCreateCaveGeometry(
  mesh: SceneChunkMesh,
  rock: boolean,
  springs: ReadonlySet<string> = new Set()
) {
  const positions: number[] = [],
    uvs: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const push = (original: Point, visual: Point, normal: Point) => {
    positions.push(...visual)
    uvs.push(...planarUv(original, normal))
    const v = mineralVariation(original)
    colors.push(v, v, v)
  }
  for (let offset = 0; offset < mesh.positions.length; offset += 12) {
    if (sceneIsSpringFloorFace(mesh, offset, springs)) continue
    const normal = triple(mesh.normals, offset)
    const corners = Array.from({ length: 4 }, (_, i) =>
      triple(mesh.positions, offset + i * 3)
    )
    const raised = rock && corners.some((c) => c[1] > 0)
    const first = positions.length / 3
    for (const corner of corners)
      push(corner, raised ? weatheredPoint(corner) : corner, normal)
    if (raised) {
      const mid: Point = [
        corners.reduce((a, c) => a + c[0], 0) / 4,
        corners.reduce((a, c) => a + c[1], 0) / 4,
        corners.reduce((a, c) => a + c[2], 0) / 4,
      ]
      const wp = weatheredPoint(mid)
      const d =
        (noise(mid[0] * 0.7 + mid[1], mid[2] * 0.7, 47, 23) - 0.5) * 0.31
      push(
        mid,
        [wp[0] + normal[0] * d, wp[1] + normal[1] * d, wp[2] + normal[2] * d],
        normal
      )
      for (let i = 0; i < 4; i++)
        indices.push(first + i, first + ((i + 1) % 4), first + 4)
    } else
      indices.push(first, first + 1, first + 2, first, first + 2, first + 3)
  }
  const geometry = new BufferGeometry()
  geometry.name = mesh.name
  geometry.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(positions), 3)
  )
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2))
  geometry.setAttribute(
    "color",
    new BufferAttribute(new Float32Array(colors), 3)
  )
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}
