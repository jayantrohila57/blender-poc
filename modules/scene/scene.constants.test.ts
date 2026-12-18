import {
  sceneResolveErrorShellStyle,
  sceneResolveShellStyle,
} from "@modules/scene/scene.constants"
import { describe, expect, it } from "vitest"

describe("scene shell style helpers", () => {
  it("selects inset vs viewport shell styles", () => {
    expect(sceneResolveShellStyle("viewport").position).toBe("fixed")
    expect(sceneResolveShellStyle("inset").position).toBe("absolute")
  })

  it("adds centred error layout", () => {
    const style = sceneResolveErrorShellStyle("inset")
    expect(style.display).toBe("flex")
    expect(style.alignItems).toBe("center")
  })
})