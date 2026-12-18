import { usePlayerStore } from "@modules/player/stores/player-store"
import { PLAYER_WORLD } from "@modules/player/player.constants"
import { playerBindE2eTestApi } from "@modules/player/utils/player-e2e-test-api"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

describe("playerBindE2eTestApi", () => {
  beforeEach(() => {
    vi.stubGlobal("window", {
      __PLAYER_E2E__: undefined,
    } as Window & { __PLAYER_E2E__?: unknown })
    usePlayerStore.setState({
      tilePosition: { ...PLAYER_WORLD.initialTile },
      position: { ...PLAYER_WORLD.initialPosition },
      orientationQuaternion: { x: 0, y: 0, z: 0, w: 1 },
      isRolling: false,
      speedMetersPerSecond: 0,
      movementState: "idle",
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("no-ops when the E2E flag is disabled", () => {
    vi.stubEnv("NEXT_PUBLIC_PLAYER_INPUT_E2E", "")
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    const unbind = playerBindE2eTestApi(session)
    expect(window.__PLAYER_E2E__).toBeUndefined()
    unbind()
    vi.unstubAllEnvs()
  })

  it("no-ops when window is unavailable", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    const priorWindow = globalThis.window
    // @ts-expect-error test shim
    globalThis.window = undefined
    expect(playerBindE2eTestApi(session)()).toBeUndefined()
    globalThis.window = priorWindow
  })

  it("exposes tile and recovery helpers when E2E mode is enabled", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    const unbind = playerBindE2eTestApi(session)
    expect(window.__PLAYER_E2E__).toBeDefined()
    expect(window.__PLAYER_E2E__?.getTilePosition()).toEqual({ tileX: 0, tileZ: 0 })
    expect(window.__PLAYER_E2E__?.getSpawnState().resolvedTile).toBeNull()
    window.__PLAYER_E2E__?.placeBlock({ cellX: 0, cellY: -1, cellZ: 0 }, "grass")
    expect(
      window.__PLAYER_E2E__?.removeBlock({ cellX: 0, cellY: -1, cellZ: 0 })
    ).toBe(true)
    expect(window.__PLAYER_E2E__?.applySpawnRecovery().status).toBe("no-valid-tile")
    unbind()
    expect(window.__PLAYER_E2E__).toBeUndefined()
  })
})