import { useGameplayPlayerAttributes } from "@modules/gameplay/stores/gameplay-player-attributes-store"
import { gameplayPeekGravityScale } from "@modules/gameplay/utils/gameplay-gravity-zone"
import { gameplayAttributesPeekSnapshot } from "@modules/gameplay/utils/gameplay-player-attributes-api"
import { playerGetLevelBaseTuning } from "@modules/player"
import { usePlayerTuning } from "@modules/player/stores/player-store"

export function gameplayApplyPlayerTuningFromAttributes(): void {
  const properties = gameplayAttributesPeekSnapshot().propertiesResolved
  const base = playerGetLevelBaseTuning()
  const move = Math.max(0.25, properties.movementSpeed)
  const jump = Math.max(0.25, properties.jumpHeight)
  const gravityScale = gameplayPeekGravityScale()
  const massFactor = Math.max(0.5, Math.min(2, properties.mass))

  usePlayerTuning.setState({
    rollSpeed: base.rollSpeed * move,
    climbSpeed: base.climbSpeed * move,
    swimSpeed: base.swimSpeed * move,
    swimUpSpeed: base.swimUpSpeed * move,
    jumpHeight: base.jumpHeight * jump,
    gravity: base.gravity * gravityScale * massFactor,
  })
}

export function gameplayRegisterPlayerTuningSync(): () => void {
  gameplayApplyPlayerTuningFromAttributes()
  return useGameplayPlayerAttributes.subscribe(() => {
    gameplayApplyPlayerTuningFromAttributes()
  })
}
