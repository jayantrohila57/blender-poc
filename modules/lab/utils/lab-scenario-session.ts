import { gameplaySetCapabilities } from "@modules/gameplay/utils/gameplay-capabilities"

let activeCapabilities = new Set<string>()

export function labSetScenarioCapabilities(
  capabilities: readonly string[]
): void {
  activeCapabilities = new Set(capabilities)
  gameplaySetCapabilities(capabilities)
}

export function labPeekScenarioCapabilities(): ReadonlySet<string> {
  return activeCapabilities
}
