import type {
  AbilityDiagnosticEntry,
  AbilityRuntimeState,
} from "@modules/abilities/abilities.types"
import { ABILITY_DEFINITIONS } from "@modules/abilities/utils/ability-default-registry"
import { create } from "zustand"

const LAB_UNLOCKED = new Set(ABILITY_DEFINITIONS.map((entry) => entry.id))

const INITIAL: AbilityRuntimeState = {
  sessionGeneration: null,
  unlockedIds: LAB_UNLOCKED,
  equippedIds: ABILITY_DEFINITIONS.map((entry) => entry.id),
  cooldownEndsAtMs: {},
  charges: {},
  active: [],
  nextInstanceId: 1,
  lastDiagnostics: null,
}

export const useAbilitiesRuntime = create<AbilityRuntimeState>(() => ({
  ...INITIAL,
}))

export function abilitiesPeekRuntime(): AbilityRuntimeState {
  return useAbilitiesRuntime.getState()
}

export function abilitiesRuntimeBindSession(sessionGeneration: number): void {
  useAbilitiesRuntime.setState({
    sessionGeneration,
    cooldownEndsAtMs: {},
    charges: {},
    active: [],
    nextInstanceId: 1,
  })
}

export function abilitiesRuntimeResetProgression(): void {
  useAbilitiesRuntime.setState({
    unlockedIds: new Set(LAB_UNLOCKED),
    equippedIds: ABILITY_DEFINITIONS.map((entry) => entry.id),
    cooldownEndsAtMs: {},
    charges: {},
    active: [],
  })
}

export function abilitiesRuntimeSetDiagnostic(
  entry: AbilityDiagnosticEntry
): void {
  useAbilitiesRuntime.setState({ lastDiagnostics: entry })
}

export function abilitiesRuntimeUnlock(abilityId: string): void {
  const { unlockedIds } = useAbilitiesRuntime.getState()
  if (unlockedIds.has(abilityId)) return
  useAbilitiesRuntime.setState({
    unlockedIds: new Set([...unlockedIds, abilityId]),
  })
}

export function abilitiesRuntimeSetEquipped(ids: readonly string[]): void {
  useAbilitiesRuntime.setState({ equippedIds: [...ids] })
}

export function abilitiesRuntimePatch(
  patch: Partial<
    Pick<
      AbilityRuntimeState,
      | "cooldownEndsAtMs"
      | "charges"
      | "active"
      | "nextInstanceId"
      | "unlockedIds"
      | "equippedIds"
    >
  >
): void {
  useAbilitiesRuntime.setState(patch)
}
