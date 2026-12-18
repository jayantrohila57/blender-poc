import { playerIsGameplayInputBlocked } from "@modules/player/utils/player-is-gameplay-input-blocked"
import { describe, expect, it } from "vitest"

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
})