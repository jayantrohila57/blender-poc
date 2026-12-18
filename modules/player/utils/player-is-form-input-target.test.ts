import { playerIsFormInputTarget } from "@modules/player/utils/player-is-form-input-target"
import { describe, expect, it } from "vitest"

// @vitest-environment happy-dom

describe("playerIsFormInputTarget", () => {
  it("returns false for null and non-elements", () => {
    expect(playerIsFormInputTarget(null)).toBe(false)
    expect(playerIsFormInputTarget(document)).toBe(false)
  })

  it("detects form controls and contenteditable", () => {
    expect(playerIsFormInputTarget(document.createElement("input"))).toBe(true)
    expect(playerIsFormInputTarget(document.createElement("textarea"))).toBe(true)
    expect(playerIsFormInputTarget(document.createElement("select"))).toBe(true)
    const editable = document.createElement("div")
    editable.contentEditable = "true"
    expect(playerIsFormInputTarget(editable)).toBe(true)
    expect(playerIsFormInputTarget(document.createElement("div"))).toBe(false)
  })
})