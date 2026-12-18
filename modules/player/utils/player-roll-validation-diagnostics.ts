import type { PlayerRollValidationDiagnostic } from "@modules/player/utils/player-roll-validation-diagnostics.types"

let lastRollValidationDiagnostic: PlayerRollValidationDiagnostic | null = null
let activeRollTargetTile: PlayerRollValidationDiagnostic["targetTile"] | null =
  null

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

export function playerSetActiveRollTargetTile(
  targetTile: PlayerRollValidationDiagnostic["targetTile"]
): void {
  activeRollTargetTile = { ...targetTile }
  playerNotifyRollValidationDiagnosticListeners()
}

export function playerClearActiveRollTargetTile(): void {
  activeRollTargetTile = null
  playerNotifyRollValidationDiagnosticListeners()
}

export function playerPeekActiveRollTargetTile(): PlayerRollValidationDiagnostic["targetTile"] | null {
  return activeRollTargetTile
    ? { ...activeRollTargetTile }
    : null
}

/** @internal Test isolation */
export function playerResetRollValidationDiagnosticsForTests(): void {
  lastRollValidationDiagnostic = null
  activeRollTargetTile = null
  rollValidationDiagnosticListeners.clear()
}