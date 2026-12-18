import { PLAYER_INPUT_E2E_ENABLED } from "@modules/player/player-input-e2e.constants"
import { PLAYER_TOUCH_PAD } from "@modules/player/player-touch.constants"
import type { PlayerInputDeviceKind } from "@modules/player/utils/player-input-device.types"

export type PlayerTouchPadVisibilityContext = Readonly<{
  activeInputDevice: PlayerInputDeviceKind | null
  hasCoarsePointer: boolean
  hasTouchCapability: boolean
  viewportBelowMaxWidth: boolean
}>

export function playerTouchPadShouldShow(
  context: PlayerTouchPadVisibilityContext
): boolean {
  if (!context.viewportBelowMaxWidth) {
    return false
  }

  if (PLAYER_INPUT_E2E_ENABLED) {
    return true
  }

  const touchPreferred =
    context.hasCoarsePointer ||
    context.hasTouchCapability ||
    context.activeInputDevice === "touch"

  return touchPreferred
}

export function playerTouchPadMaxWidthMediaQuery(): string {
  return `(max-width: ${PLAYER_TOUCH_PAD.maxViewportWidthPx}px)`
}