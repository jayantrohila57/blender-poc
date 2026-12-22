import { SCENE_RENDERING_CONFIGURATION } from "@modules/scene/scene-rendering.constants"
import type { SceneChunkMesh } from "@modules/scene/utils/scene-chunk.types"
import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  MeshLambertMaterial,
  NoToneMapping,
  type WebGLRenderer,
} from "@workspace/three"

/** Convert production chunk buffers into per-renderer, disposable geometry. */
export function sceneCreateVoxelGeometry(mesh: SceneChunkMesh): BufferGeometry {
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
  geometry.setIndex(new BufferAttribute(mesh.indices, 1))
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
