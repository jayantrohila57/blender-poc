export function worldFormatMeters(value: number): string {
  return `${value.toFixed(2)} m`
}

export function worldFormatTileCount(tileCount: number): string {
  return String(tileCount)
}

export function worldFormatGridVisibility(visible: boolean): string {
  return visible ? "Visible" : "Hidden"
}
