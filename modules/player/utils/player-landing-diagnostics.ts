import type { PlayerLandingDiagnostic } from "@modules/player/player.types"

type LandingListener = () => void

let lastLanding: PlayerLandingDiagnostic | null = null
const listeners = new Set<LandingListener>()

export function playerPeekLandingDiagnostic(): PlayerLandingDiagnostic | null {
  return lastLanding
}

export function playerSubscribeLandingDiagnostics(
  listener: LandingListener
): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function playerRecordLandingDiagnostic(
  diagnostic: PlayerLandingDiagnostic
): void {
  lastLanding = diagnostic
  for (const listener of listeners) {
    listener()
  }
}

export function playerClearLandingDiagnostic(): void {
  lastLanding = null
  for (const listener of listeners) {
    listener()
  }
}
