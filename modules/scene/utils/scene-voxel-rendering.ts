import { SCENE_RENDERING_CONFIGURATION } from "@modules/scene/scene-rendering.constants"
import type { SceneChunkMesh } from "@modules/scene/utils/scene-chunk.types"
import { VOXEL_UNIT } from "@modules/voxel"
import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  MeshLambertMaterial,
  NoToneMapping,
  type WebGLRenderer,
} from "@workspace/three"

/** Render-only opening over a walkable spring; physical support stays intact. */
export function sceneIsSpringFloorFace(
  mesh: SceneChunkMesh,
  offset: number,
  springs: ReadonlySet<string>
) {
  if (
    mesh.appearance.opacity < 1 ||
    !springs.size ||
    mesh.normals[offset + 1] !== 1 ||
    mesh.positions[offset + 1] !== 0
  )
    return false
  const unit = VOXEL_UNIT.tileSizeMeters
  const x = Math.floor(
    ((mesh.positions[offset] ?? 0) + (mesh.positions[offset + 6] ?? 0)) /
      (2 * unit)
  )
  const z = Math.floor(
    ((mesh.positions[offset + 2] ?? 0) + (mesh.positions[offset + 8] ?? 0)) /
      (2 * unit)
  )
  return springs.has(`${x},${z}`)
}

/** Convert production chunk buffers into per-renderer, disposable geometry. */
export function sceneCreateVoxelGeometry(
  mesh: SceneChunkMesh,
  springs: ReadonlySet<string> = new Set()
): BufferGeometry {
  const geometry = new BufferGeometry()
  geometry.name = mesh.name
  geometry.setAttribute("position", new BufferAttribute(mesh.positions, 3))
  geometry.setAttribute("normal", new BufferAttribute(mesh.normals, 3))
  // Faces are emitted in groups of four. Rotate their UVs deterministically so repeated stone tiles vary.
  const uv = new Float32Array((mesh.positions.length / 3) * 2)
  const corners = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ] as const
  for (let i = 0; i < mesh.positions.length / 12; i++) {
    const offset = i * 12
    const rotation =
      Math.abs(
        Math.round(
          (mesh.positions[offset] ?? 0) * 17 +
            (mesh.positions[offset + 1] ?? 0) * 31 +
            (mesh.positions[offset + 2] ?? 0) * 47
        )
      ) % 4
    for (let j = 0; j < 4; j++) {
      const corner = corners[(j + rotation) % 4] ?? corners[0]
      uv[(i * 4 + j) * 2] = corner[0]
      uv[(i * 4 + j) * 2 + 1] = corner[1]
    }
  }
  geometry.setAttribute("uv", new BufferAttribute(uv, 2))
  const indices = springs.size
    ? mesh.indices.filter(
        (_, index) =>
          !sceneIsSpringFloorFace(mesh, Math.floor(index / 6) * 12, springs)
      )
    : mesh.indices
  geometry.setIndex(new BufferAttribute(indices, 1))
  return geometry
}

/** Match the production world's transparency and depth-writing rules. */
export function sceneCreateVoxelMaterial(
  color: string,
  opacity: number
): MeshLambertMaterial {
  return new MeshLambertMaterial({
    color,
    opacity,
    transparent: opacity < 1,
    depthWrite: opacity >= 1,
  })
}

/** Shared baseline settings for interactive and offscreen voxel renderers. */
export function sceneApplyRenderSettings(
  renderer: Pick<WebGLRenderer, "toneMapping" | "toneMappingExposure">
): void {
  const { toneMapping } = SCENE_RENDERING_CONFIGURATION
  renderer.toneMapping = toneMapping.enabled
    ? ACESFilmicToneMapping
    : NoToneMapping
  renderer.toneMappingExposure = toneMapping.enabled ? toneMapping.exposure : 1
}
