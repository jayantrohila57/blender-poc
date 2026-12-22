import {
  GAMEPLAY_ELEMENT_DEFINITIONS,
  gameplayCreateDefaultElementProgress,
} from "@modules/gameplay/gameplay-element-registry"
import {
  GAMEPLAY_EP_DEFAULT_CURRENT,
  GAMEPLAY_EP_DEFAULT_MAX,
  GAMEPLAY_HP_DEFAULT_CURRENT,
  GAMEPLAY_HP_DEFAULT_MAX,
  GAMEPLAY_LEVEL_DEFAULT,
  GAMEPLAY_MP_DEFAULT_CURRENT,
  GAMEPLAY_MP_DEFAULT_MAX,
  GAMEPLAY_REGEN_DEFAULT,
  GAMEPLAY_SECONDARY_PROPERTIES_DEFAULT,
  GAMEPLAY_SOUL_POINTS_DEFAULT,
  GAMEPLAY_XP_DEFAULT,
} from "@modules/gameplay/gameplay-player-attributes.constants"
import type {
  GameplayElementState,
  GameplayPlayerAttributesState,
} from "@modules/gameplay/gameplay-player-attributes.types"
import { create } from "zustand"

function createDefaultElements(): GameplayElementState {
  return Object.fromEntries(
    GAMEPLAY_ELEMENT_DEFINITIONS.map((entry) => [
      entry.id,
      gameplayCreateDefaultElementProgress(),
    ])
  ) as GameplayElementState
}

let resourceDefaults: Readonly<{ hp: number; ep: number; mp: number }> | null =
  null

export function gameplaySetLevelResourceDefaults(
  resources: typeof resourceDefaults
): void {
  resourceDefaults = resources
}

export function gameplayPlayerAttributesInitialState(
  sessionGeneration: number | null = null
): GameplayPlayerAttributesState {
  return {
    sessionGeneration,
    hp: {
      current: resourceDefaults?.hp ?? GAMEPLAY_HP_DEFAULT_CURRENT,
      max: resourceDefaults?.hp ?? GAMEPLAY_HP_DEFAULT_MAX,
    },
    ep: {
      current: resourceDefaults?.ep ?? GAMEPLAY_EP_DEFAULT_CURRENT,
      max: resourceDefaults?.ep ?? GAMEPLAY_EP_DEFAULT_MAX,
    },
    mp: {
      current: resourceDefaults?.mp ?? GAMEPLAY_MP_DEFAULT_CURRENT,
      max: resourceDefaults?.mp ?? GAMEPLAY_MP_DEFAULT_MAX,
    },
    xpTotal: GAMEPLAY_XP_DEFAULT,
    level: GAMEPLAY_LEVEL_DEFAULT,
    soulPoints: GAMEPLAY_SOUL_POINTS_DEFAULT,
    regen: { ...GAMEPLAY_REGEN_DEFAULT },
    propertiesBase: { ...GAMEPLAY_SECONDARY_PROPERTIES_DEFAULT },
    modifiers: [],
    statusEffects: [],
    elements: createDefaultElements(),
    grantedRewardIds: {},
    lastDamageAtMs: null,
    lifecycle: "alive",
    nextStatusInstanceId: 1,
  }
}

export const useGameplayPlayerAttributes =
  create<GameplayPlayerAttributesState>(() =>
    gameplayPlayerAttributesInitialState()
  )

export function gameplayPlayerAttributesReset(sessionGeneration: number): void {
  useGameplayPlayerAttributes.setState(
    gameplayPlayerAttributesInitialState(sessionGeneration),
    true
  )
}

export function gameplayPlayerAttributesSetSession(
  sessionGeneration: number | null
): void {
  useGameplayPlayerAttributes.setState({ sessionGeneration })
}
