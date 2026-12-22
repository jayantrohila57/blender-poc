import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerInputKeyCaptureIsActive } from "@modules/player/utils/player-input-key-capture"
import { playerIsFormInputTarget } from "@modules/player/utils/player-is-form-input-target"
import {
  worldIsSessionGameplayBlocked,
  worldPeekSessionLifecycle,
  worldSubscribeSessionLifecycle,
} from "@modules/world"

let explicitlyBlocked = false
const temporaryBlocks = new Set<symbol>()
const listeners = new Set<(blocked: boolean) => void>()

export function playerSubscribeInputGate(listener: (blocked: boolean) => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function refreshGate() {
  const blocked = playerIsGameplayInputBlockedFromDocument()
  for (const listener of listeners) listener(blocked)
}

/** One owner combines lifecycle, editor and menu state. Other gates still apply. */
export function playerSetInputBlocked(blocked: boolean): void {
  if (blocked === explicitlyBlocked) return
  explicitlyBlocked = blocked
  refreshGate()
}

/** Independent scoped input lock for temporary gameplay presentations. */
export function playerAcquireInputBlock(): () => void {
  const token = Symbol("temporary-player-input-block")
  temporaryBlocks.add(token)
  refreshGate()
  return () => {
    if (temporaryBlocks.delete(token)) refreshGate()
  }
}

/** Settings / modal overlay is mounted (blocks device-neutral submits without a keyboard target). */
export function playerIsGameplayOverlayActive(): boolean {
  if (typeof document === "undefined") {
    return false
  }

  return Boolean(document.querySelector('[data-slot="dialog-popup"]'))
}

function isUiTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return (
    playerIsFormInputTarget(target) ||
    Boolean(
      target.closest(
        'button, [role="button"], [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], [role="combobox"], [role="textbox"], [role="slider"], [role="spinbutton"]'
      )
    )
  )
}

/** Respect both the keyboard event target and the currently focused control. */
export function playerIsGameplayInputBlocked(
  target: EventTarget | null
): boolean {
  return (
    playerIsGameplayInputBlockedFromDocument() ||
    (typeof document !== "undefined" &&
      target !== document.activeElement &&
      isUiTarget(target))
  )
}

/** Gate for touch/gamepad adapters that submit without a DOM event target. */
export function playerIsGameplayInputBlockedFromDocument(): boolean {
  if (
    explicitlyBlocked ||
    temporaryBlocks.size > 0 ||
    playerInputKeyCaptureIsActive()
  )
    return true
  if (typeof document === "undefined") return false
  return (
    worldIsSessionGameplayBlocked() ||
    usePlayerStore.getState().motion.phase === "respawning" ||
    document.visibilityState === "hidden" ||
    !document.hasFocus() ||
    isUiTarget(document.activeElement) ||
    playerIsGameplayOverlayActive()
  )
}

// :focus-visible can change on Space itself. Release only pointer-clicked
// buttons, leaving Tab, keyboard activation and programmatic focus intact.
function releasePointerFocus(event: MouseEvent) {
  if (!event.detail || !(event.target instanceof Element)) return
  const button = event.target.closest<HTMLElement>('button, [role="button"]')
  if (
    button &&
    button === document.activeElement &&
    !button.closest('dialog, [role="dialog"], [role="menu"]')
  )
    button.blur()
}

let sessionEvents: AbortController | undefined

function syncSessionGate() {
  if (worldPeekSessionLifecycle().phase === "unavailable") {
    sessionEvents?.abort()
    sessionEvents = undefined
  } else if (!sessionEvents) {
    sessionEvents = new AbortController()
    const { signal } = sessionEvents
    document.addEventListener("click", releasePointerFocus, { signal })
    document.addEventListener("focusin", refreshGate, { signal })
    document.addEventListener("focusout", refreshGate, { signal })
    document.addEventListener("visibilitychange", refreshGate, { signal })
    window.addEventListener("blur", refreshGate, { signal })
    window.addEventListener("focus", refreshGate, { signal })
  }
  refreshGate()
}

if (typeof document !== "undefined") {
  worldSubscribeSessionLifecycle(syncSessionGate)
  syncSessionGate()
}
