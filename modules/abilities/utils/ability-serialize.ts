import type { AbilitySessionDocumentV1 } from "@modules/abilities/abilities.types"
import {
  abilitiesPeekRuntime,
  abilitiesRuntimePatch,
} from "@modules/abilities/stores/abilities-runtime-store"

export function abilitySerializeSessionDocument(): AbilitySessionDocumentV1 {
  const state = abilitiesPeekRuntime()
  return {
    version: 1,
    unlockedIds: [...state.unlockedIds],
    equippedIds: [...state.equippedIds],
    charges: { ...state.charges },
  }
}

export function abilityRestoreSessionDocument(
  doc: AbilitySessionDocumentV1
): void {
  abilitiesRuntimePatch({
    unlockedIds: new Set(doc.unlockedIds),
    equippedIds: [...doc.equippedIds],
    charges: { ...doc.charges },
  })
}
