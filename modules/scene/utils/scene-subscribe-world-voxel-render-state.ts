import type { SceneWorldVoxelRenderState } from "@modules/scene/utils/scene-build-world-voxel-render-state"
import { sceneBuildWorldVoxelRenderState } from "@modules/scene/utils/scene-build-world-voxel-render-state"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

export function sceneSubscribeWorldVoxelRenderState(
  session: WorldGameSession,
  onChange: (state: SceneWorldVoxelRenderState) => void
): () => void {
  const sync = () => {
    onChange(sceneBuildWorldVoxelRenderState(session))
  }

  sync()
  const unsubscribeVolume = session.volume.subscribe(sync)

  return () => {
    unsubscribeVolume()
  }
}
