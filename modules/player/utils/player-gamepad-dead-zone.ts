import { PLAYER_GAMEPAD_STANDARD } from "@modules/player/player-gamepad.constants"
import { PLAYER_GAMEPAD_DEAD_ZONE } from "@modules/player/player-input-preferences.constants"

export function playerGamepadClampDeadZone(value: number): number {
  if (Number.isNaN(value)) {
    return PLAYER_GAMEPAD_STANDARD.stickEnterThreshold
  }

  return Math.min(
    PLAYER_GAMEPAD_DEAD_ZONE.max,
    Math.max(PLAYER_GAMEPAD_DEAD_ZONE.min, value)
  )
}

export function playerGamepadStickThresholdsFromDeadZone(
  deadZone: number
): Readonly<{
  enterThreshold: number
  exitThreshold: number
}> {
  const enterThreshold = playerGamepadClampDeadZone(deadZone)
  const exitThreshold = Math.max(
    PLAYER_GAMEPAD_DEAD_ZONE.min,
    enterThreshold *
      (PLAYER_GAMEPAD_STANDARD.stickExitThreshold /
        PLAYER_GAMEPAD_STANDARD.stickEnterThreshold)
  )

  return { enterThreshold, exitThreshold }
}
