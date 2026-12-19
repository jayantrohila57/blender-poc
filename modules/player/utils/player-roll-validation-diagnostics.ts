import type { PlayerRollValidationDiagnostic } from "@modules/player/utils/player-roll-validation-diagnostics.types"

let lastRollValidationDiagnostic: PlayerRollValidationDiagnostic | null = null

const rollValidationDiagnosticListeners = new Set<() => void>()

function playerNotifyRollValidationDiagnosticListeners(): void {
  for (const listener of rollValidationDiagnosticListeners) {
    listener()
  }
}

export function playerSubscribeRollValidationDiagnostics(
  listener: () => void
): () => void {
  rollValidationDiagnosticListeners.add(listener)
  return () => {
    rollValidationDiagnosticListeners.delete(listener)
  }
}

export function playerRecordRollValidationDiagnostic(
  diagnostic: PlayerRollValidationDiagnostic
): void {
  lastRollValidationDiagnostic = diagnostic
  playerNotifyRollValidationDiagnosticListeners()
}

export function playerPeekRollValidationDiagnostic(): PlayerRollValidationDiagnostic | null {
  return lastRollValidationDiagnostic
}

/** Clears the last roll diagnostic snapshot for session replacement. */
export function playerClearRollValidationDiagnostics(): void {
  lastRollValidationDiagnostic = null
  playerNotifyRollValidationDiagnosticListeners()
}
