import { worldBindE2eTestApi } from "@modules/world/utils/world-e2e-test-api"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

describe("worldBindE2eTestApi", () => {
  beforeEach(() => {
    vi.stubGlobal("window", {
      __WORLD_E2E__: undefined,
    } as Window & { __WORLD_E2E__?: unknown })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("no-ops when window is unavailable", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    const priorWindow = globalThis.window
    // @ts-expect-error test shim
    globalThis.window = undefined
    expect(worldBindE2eTestApi(session)()).toBeUndefined()
    globalThis.window = priorWindow
  })

  it("no-ops when the E2E flag is disabled", () => {
    vi.stubEnv("NEXT_PUBLIC_PLAYER_INPUT_E2E", "")
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    const unbind = worldBindE2eTestApi(session)
    expect(window.__WORLD_E2E__).toBeUndefined()
    unbind()
    expect(unbind).not.toThrow
    vi.unstubAllEnvs()
  })

  it("exposes a placeBlock helper when E2E mode is enabled", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    const unbind = worldBindE2eTestApi(session)
    expect(window.__WORLD_E2E__).toBeDefined()
    expect(window.__WORLD_E2E__?.getSpawnState().resolvedTile).toBeNull()
    expect(
      window.__WORLD_E2E__?.removeBlock({ cellX: 0, cellY: -1, cellZ: 0 })
    ).toBe(false)
    window.__WORLD_E2E__?.placeBlock({ cellX: 0, cellY: -1, cellZ: 0 }, "grass")
    expect(session.volume.isOccupied({ cellX: 0, cellY: -1, cellZ: 0 })).toBe(
      true
    )
    expect(window.__WORLD_E2E__?.getRevision()).toBe(session.getRevision())
    expect(window.__WORLD_E2E__?.getSpawnState().resolvedTile).toEqual({
      tileX: 0,
      tileZ: 0,
    })
    expect(
      window.__WORLD_E2E__?.removeBlock({ cellX: 0, cellY: -1, cellZ: 0 })
    ).toBe(true)
    unbind()
    expect(window.__WORLD_E2E__).toBeUndefined()
  })
})
