import { playerIsFormInputTarget } from "@modules/player/utils/player-is-form-input-target"

/** Block game rolls when typing or when shell overlays (e.g. settings dialog) are focused. */
export function playerIsGameplayInputBlocked(
  target: EventTarget | null
): boolean {
  if (playerIsFormInputTarget(target)) {
    return true
  }

  if (!(target instanceof HTMLElement)) {
    return false
  }

  return Boolean(target.closest('[role="dialog"]'))
}