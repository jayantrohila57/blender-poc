import {
  gameplayPlayerAttributesInitialState,
  gameplayPlayerAttributesReset,
  gameplayPlayerAttributesSetSession,
  gameplayResolveResourceCapacity,
  useGameplayPlayerAttributes,
} from "@modules/gameplay/stores/gameplay-player-attributes-store"
import { gameplayAttributesRegenReset } from "@modules/gameplay/utils/gameplay-player-attributes-regen"
import { gameplayResetPlayerStatusTicks } from "@modules/gameplay/utils/gameplay-status-effect-tick"

export type GameplayPlayerResetPolicy =
  "lab_deterministic" | "world_session" | "none"

let pendingPolicy: GameplayPlayerResetPolicy = "world_session"

export function gameplayQueuePlayerResetPolicy(
  policy: GameplayPlayerResetPolicy
): void {
  pendingPolicy = policy
}

export function gameplayConsumePlayerResetPolicy(): GameplayPlayerResetPolicy {
  const policy = pendingPolicy
  pendingPolicy = "world_session"
  return policy
}

export function gameplayPlayerAttributesApplyResetPolicy(
  sessionGeneration: number,
  policy: GameplayPlayerResetPolicy
): void {
  gameplayAttributesRegenReset()
  gameplayResetPlayerStatusTicks()

  switch (policy) {
    case "lab_deterministic":
      gameplayPlayerAttributesReset(sessionGeneration)
      return
    case "world_session":
      gameplayPlayerAttributesResetSessionKeepProgression(sessionGeneration)
      return
    case "none":
      gameplayPlayerAttributesSetSession(sessionGeneration)
      return
  }
}

function gameplayPlayerAttributesResetSessionKeepProgression(
  sessionGeneration: number
): void {
  const preserved = useGameplayPlayerAttributes.getState()
  const fresh = gameplayPlayerAttributesInitialState(sessionGeneration)
  useGameplayPlayerAttributes.setState(
    {
      ...fresh,
      ...gameplayResolveResourceCapacity(fresh, preserved.level),
      xpTotal: preserved.xpTotal,
      level: preserved.level,
      soulPoints: preserved.soulPoints,
      elements: preserved.elements,
      grantedRewardIds: preserved.grantedRewardIds,
      propertiesBase: preserved.propertiesBase,
    },
    true
  )
}
