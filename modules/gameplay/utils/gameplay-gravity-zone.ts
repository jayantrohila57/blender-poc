let gravityScale = 1

export function gameplaySetGravityScale(scale: number): void {
  gravityScale = Math.max(0.25, Math.min(2.5, scale))
}

export function gameplayPeekGravityScale(): number {
  return gravityScale
}

export function gameplayResetGravityZone(): void {
  gravityScale = 1
}
