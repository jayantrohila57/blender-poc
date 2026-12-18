let capturing = false

export function playerInputKeyCaptureIsActive(): boolean {
  return capturing
}

export function playerInputKeyCaptureBegin(): void {
  capturing = true
}

export function playerInputKeyCaptureEnd(): void {
  capturing = false
}
