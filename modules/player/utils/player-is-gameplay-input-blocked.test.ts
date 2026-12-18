import { playerInputKeyCaptureBegin, playerInputKeyCaptureEnd } from "@modules/player/utils/player-input-key-capture"
import {
  playerIsGameplayInputBlocked,
  playerIsGameplayInputBlockedFromDocument,
  playerIsGameplayOverlayActive,
} from "@modules/player/utils/player-is-gameplay-input-blocked"
import { describe, expect, it, vi } from "vitest"

// @vitest-environment happy-dom

describe("playerIsGameplayInputBlocked", () => {
  it("blocks form targets and dialog descendants", () => {
    const input = document.createElement("input")
    expect(playerIsGameplayInputBlocked(input)).toBe(true)

    const dialog = document.createElement("div")
    dialog.setAttribute("role", "dialog")
    const child = document.createElement("span")
    dialog.append(child)
    document.body.append(dialog)
    expect(playerIsGameplayInputBlocked(child)).toBe(true)
    dialog.remove()
  })

  it("allows ordinary layout elements", () => {
    const div = document.createElement("div")
    expect(playerIsGameplayInputBlocked(div)).toBe(false)
  })

  it("blocks device-neutral checks when overlay is active", () => {
    const popup = document.createElement("div")
    popup.setAttribute("data-slot", "dialog-popup")
    document.body.append(popup)
    expect(playerIsGameplayInputBlocked(null)).toBe(true)
    popup.remove()
  })

  it("blocks while key capture is active or the tab is hidden", () => {
    playerInputKeyCaptureBegin()
    expect(playerIsGameplayInputBlockedFromDocument()).toBe(true)
    playerInputKeyCaptureEnd()

    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden")
    expect(playerIsGameplayInputBlockedFromDocument()).toBe(true)
  })

  it("blocks when settings overlay is mounted", () => {
    const popup = document.createElement("div")
    popup.setAttribute("data-slot", "dialog-popup")
    document.body.append(popup)
    const div = document.createElement("div")
    expect(playerIsGameplayOverlayActive()).toBe(true)
    expect(playerIsGameplayInputBlocked(div)).toBe(true)
    expect(playerIsGameplayInputBlockedFromDocument()).toBe(true)
    popup.remove()
  })
})