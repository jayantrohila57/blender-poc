import {
  PLAYER_INITIAL_FRAME,
  usePlayerStore,
} from "@modules/player/stores/player-store"
import { playerDirectionalInputClear } from "@modules/player/utils/player-directional-input"
import { playerGamepadInputClear } from "@modules/player/utils/player-gamepad-input"
import { playerClearLandingDiagnostic } from "@modules/player/utils/player-landing-diagnostics"
import { playerClearRollValidationDiagnostics } from "@modules/player/utils/player-roll-validation-diagnostics"
import { playerClearSpawnRecoveryDiagnostic } from "@modules/player/utils/player-spawn-recovery-diagnostics"
import { playerTouchInputClear } from "@modules/player/utils/player-touch-input"

/** Clears movement and pending input; preserves `playerInputPreferences`. */
export function playerClearMotionInput(): void {
  playerDirectionalInputClear()
  playerTouchInputClear()
  playerGamepadInputClear()
}

export function playerResetForWorldSession(): void {
  playerClearMotionInput()
  playerClearRollValidationDiagnostics()
  playerClearSpawnRecoveryDiagnostic()
  playerClearLandingDiagnostic()
  usePlayerStore.setState(
    { ...PLAYER_INITIAL_FRAME, position: usePlayerStore.getState().position },
    true
  )
}
