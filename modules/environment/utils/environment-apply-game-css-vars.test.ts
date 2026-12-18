import { environmentApplyGameCssVars } from "@modules/environment/utils/environment-apply-game-css-vars"
import { describe, expect, it } from "vitest"

// @vitest-environment happy-dom

describe("environmentApplyGameCssVars", () => {
  it("sets each custom property on the target element", () => {
    const target = document.createElement("div")
    environmentApplyGameCssVars(target, {
      "--game-test": "value",
      "--game-other": "2",
    })
    expect(target.style.getPropertyValue("--game-test")).toBe("value")
    expect(target.style.getPropertyValue("--game-other")).toBe("2")
  })
})