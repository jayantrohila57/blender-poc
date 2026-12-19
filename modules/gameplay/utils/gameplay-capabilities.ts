let active = new Set<string>()

export function gameplaySetCapabilities(capabilities: readonly string[]): void {
  active = new Set(capabilities)
}

export function gameplayHasCapability(id: string): boolean {
  return active.has(id)
}

export function gameplayPeekCapabilities(): ReadonlySet<string> {
  return active
}
