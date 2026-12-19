import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerInputKeyCaptureIsActive } from "@modules/player/utils/player-input-key-capture"
import { playerIsFormInputTarget } from "@modules/player/utils/player-is-form-input-target"
import { worldIsSessionGameplayBlocked } from "@modules/world"

/** Settings / modal overlay is mounted (blocks device-neutral submits without a keyboard target). */
export function playerIsGameplayOverlayActive(): boolean {
  if (typeof document === "undefined") {
    return false
  }

  return Boolean(document.querySelector('[data-slot="dialog-popup"]'))
}

/** Block game rolls when typing, when focus is inside a dialog, or when settings is open. */
export function playerIsGameplayInputBlocked(
  target: EventTarget | null
): boolean {
  if (playerIsFormInputTarget(target)) {
    return true
  }

  if (playerIsGameplayOverlayActive()) {
    return true
  }

  if (!(target instanceof HTMLElement)) {
    return false
  }

  return Boolean(target.closest('[role="dialog"]'))
}

/** Gate for touch/gamepad adapters that submit without a DOM event target. */
export function playerIsGameplayInputBlockedFromDocument(): boolean {
  if (typeof document === "undefined") {
    return false
  }

  if (playerInputKeyCaptureIsActive()) {
    return true
  }

  if (
    worldIsSessionGameplayBlocked() ||
    usePlayerStore.getState().motion.phase === "respawning"
  ) {
    return true
  }

  if (
    typeof document !== "undefined" &&
    document.visibilityState === "hidden"
  ) {
    return true
  }

  return playerIsGameplayInputBlocked(document.activeElement)
}
