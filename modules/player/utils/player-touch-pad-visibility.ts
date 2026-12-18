import { PLAYER_INPUT_E2E_ENABLED } from "@modules/player/player-input-e2e.constants"
import type { PlayerTouchPadVisibilityMode } from "@modules/player/player-input-preferences.types"
import { PLAYER_TOUCH_PAD } from "@modules/player/player-touch.constants"
import type { PlayerInputDeviceKind } from "@modules/player/utils/player-input-device.types"

export type PlayerTouchPadVisibilityContext = Readonly<{
  activeInputDevice: PlayerInputDeviceKind | null
  hasAnyCoarsePointer: boolean
  hasCoarsePointer: boolean
  hasTouchCapability: boolean
  touchPadVisibility: PlayerTouchPadVisibilityMode
  viewportBelowMaxWidth: boolean
}>

export function playerTouchPadShouldShow(
  context: PlayerTouchPadVisibilityContext
): boolean {
  if (context.touchPadVisibility === "hidden") {
    return false
  }

  if (context.touchPadVisibility === "always") {
    return true
  }

  if (PLAYER_INPUT_E2E_ENABLED) {
    return true
  }

  const touchPreferred =
    context.hasCoarsePointer ||
    context.hasAnyCoarsePointer ||
    context.hasTouchCapability ||
    context.activeInputDevice === "touch"

  if (!touchPreferred) {
    return false
  }

  if (context.viewportBelowMaxWidth) {
    return true
  }

  return context.hasTouchCapability && context.hasAnyCoarsePointer
}

export function playerTouchPadMaxWidthMediaQuery(): string {
  return `(max-width: ${PLAYER_TOUCH_PAD.maxViewportWidthPx}px)`
}