import type {
  AbilityDiagnosticEntry,
  AbilityRuntimeState,
} from "@modules/abilities/abilities.types"
import { ABILITY_DEFINITIONS } from "@modules/abilities/utils/ability-default-registry"
import { create } from "zustand"

let levelAllowed: ReadonlySet<string> | null = null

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

export function abilitiesLevelAllows(id: string): boolean {
  return levelAllowed === null || levelAllowed.has(id)
}

export function abilitiesRuntimeSetLevelAllowedIds(
  ids: readonly string[] | null,
  preserveActive = false
): void {
  levelAllowed = ids === null ? null : new Set(ids)
  if (!preserveActive) {
    abilitiesRuntimeResetProgression()
    return
  }
  const state = useAbilitiesRuntime.getState()
  const allowed = ABILITY_DEFINITIONS.map((entry) => entry.id).filter(
    abilitiesLevelAllows
  )
  const added = allowed.filter((id) => !state.unlockedIds.has(id))
  useAbilitiesRuntime.setState({
    unlockedIds: new Set(allowed),
    equippedIds: [...state.equippedIds.filter(abilitiesLevelAllows), ...added],
  })
}

export function abilitiesRuntimeResetProgression(): void {
  const allowed = ABILITY_DEFINITIONS.map((entry) => entry.id).filter(
    abilitiesLevelAllows
  )
  useAbilitiesRuntime.setState({
    unlockedIds: new Set(allowed),
    equippedIds: allowed,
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
  if (!abilitiesLevelAllows(abilityId) || unlockedIds.has(abilityId)) return
  useAbilitiesRuntime.setState({
    unlockedIds: new Set([...unlockedIds, abilityId]),
  })
}

export function abilitiesRuntimeSetEquipped(ids: readonly string[]): void {
  useAbilitiesRuntime.setState({
    equippedIds: ids.filter(abilitiesLevelAllows),
  })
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
  useAbilitiesRuntime.setState({
    ...patch,
    ...(patch.unlockedIds
      ? {
          unlockedIds: new Set(
            [...patch.unlockedIds].filter(abilitiesLevelAllows)
          ),
        }
      : {}),
    ...(patch.equippedIds
      ? { equippedIds: patch.equippedIds.filter(abilitiesLevelAllows) }
      : {}),
  })
}
