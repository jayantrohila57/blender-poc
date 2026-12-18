import { PLAYER_WORLD } from "@modules/player/player.constants"
import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerDirectionalInputClear } from "@modules/player/utils/player-directional-input"
import { playerGamepadInputClear } from "@modules/player/utils/player-gamepad-input"
import { playerKinematicsResetSample } from "@modules/player/utils/player-kinematics-sampler"
import { playerResetIdleHoldSignatureForTests } from "@modules/player/utils/player-physics-idle-hold"
import { playerResetRollValidationDiagnosticsForTests } from "@modules/player/utils/player-roll-validation-diagnostics"
import { playerResetSpawnRecoveryDiagnosticsForTests } from "@modules/player/utils/player-spawn-recovery-diagnostics"
import { playerTouchInputClear } from "@modules/player/utils/player-touch-input"

/** Clears movement and pending input; preserves `playerInputPreferences`. */
export function playerResetForWorldSession(): void {
  usePlayerStore.setState({
    tilePosition: { ...PLAYER_WORLD.initialTile },
    position: { ...PLAYER_WORLD.initialPosition },
    orientationQuaternion: { x: 0, y: 0, z: 0, w: 1 },
    isRolling: false,
    speedMetersPerSecond: 0,
    movementState: "idle",
  })
  playerDirectionalInputClear()
  playerTouchInputClear()
  playerGamepadInputClear()
  playerKinematicsResetSample(PLAYER_WORLD.initialPosition)
  playerResetIdleHoldSignatureForTests()
  playerResetRollValidationDiagnosticsForTests()
  playerResetSpawnRecoveryDiagnosticsForTests()
}