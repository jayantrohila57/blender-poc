import { PLAYER_WORLD } from "@modules/player/player.constants"
import {
  playerResolveRestingWorldPositionForTile,
  playerRestingWorldPositionForTile,
} from "@modules/player/utils/player-resting-world-position"
import {
  worldDisposeGameSessionForTests,
  worldInitGameSession,
} from "@modules/world/utils/world-game-session"
import { afterEach, describe, expect, it } from "vitest"

describe("playerRestingWorldPositionForTile", () => {
  afterEach(() => {
    worldDisposeGameSessionForTests()
  })

  it("uses nominal tile height without a session", () => {
    expect(playerRestingWorldPositionForTile(PLAYER_WORLD.initialTile)).toEqual(
      PLAYER_WORLD.initialPosition
    )
  })

  it("anchors centre Y to voxel support top on a seeded floor", () => {
    worldInitGameSession()
    const position = playerRestingWorldPositionForTile(PLAYER_WORLD.initialTile)
    expect(position.y).toBe(0.5)
    expect(position.x).toBe(0.5)
  })

  it("falls back to nominal Y when the tile has no support", () => {
    worldInitGameSession()
    expect(
      playerRestingWorldPositionForTile({ tileX: 99, tileZ: 99 }).y
    ).toBe(PLAYER_WORLD.initialPosition.y)
  })

  it("exposes unsupported resting resolution explicitly", () => {
    worldInitGameSession()
    const resolved = playerResolveRestingWorldPositionForTile({
      tileX: 99,
      tileZ: 99,
    })
    expect(resolved.kind).toBe("unsupported")
  })

  it("uses an active global session when attached", () => {
    worldInitGameSession()
    worldDisposeGameSessionForTests()
    expect(
      playerRestingWorldPositionForTile(PLAYER_WORLD.initialTile).y
    ).toBe(PLAYER_WORLD.initialPosition.y)
  })
})