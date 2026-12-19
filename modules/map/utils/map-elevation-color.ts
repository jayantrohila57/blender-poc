export function mapShadeHexColor(
  hex: string,
  shade: number,
  strength: number
): string {
  const clamped = Math.max(-1, Math.min(1, shade * strength))
  const normalized = hex.replace("#", "")
  if (normalized.length !== 6) return hex
  const channels = [0, 2, 4].map((offset) =>
    Number.parseInt(normalized.slice(offset, offset + 2), 16)
  )
  const factor = 1 + clamped
  const scaled = channels.map((value) =>
    Math.max(0, Math.min(255, Math.round(value * factor)))
  )
  return `#${scaled
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")}`
}
