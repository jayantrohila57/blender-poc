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
