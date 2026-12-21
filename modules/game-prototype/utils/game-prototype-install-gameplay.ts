import { GAME_PROTOTYPE_CAPABILITIES } from "@modules/game-prototype/game-prototype.constants"
import { gameplayInstallObjectives } from "@modules/gameplay"
import { gameplaySetCapabilities } from "@modules/gameplay/utils/gameplay-capabilities"
import { gameplayApplyScenarioAttributeProfile } from "@modules/gameplay/utils/gameplay-scenario-attribute-session"
import type { VoxelTileCoord } from "@modules/voxel"

export function gamePrototypeInstallGameplay(
  destination: VoxelTileCoord
): void {
  gameplaySetCapabilities([...GAME_PROTOTYPE_CAPABILITIES])
  gameplayApplyScenarioAttributeProfile("game-prototype", {})
  gameplayInstallObjectives([
    {
      id: "reach-destination",
      kind: "reach_tile",
      title: "Reach the destination",
      tile: destination,
    },
  ])
}
