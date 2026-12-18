export function worldFormatMeters(value: number): string {
  return `${value.toFixed(2)} m`
}

export function worldFormatTileCount(tileCount: number): string {
  return String(tileCount)
}

export function worldFormatGridVisibility(visible: boolean): string {
  return visible ? "Visible" : "Hidden"
}

export function worldFormatSessionStatus(
  status: "uninitialized" | "detached" | "active"
): string {
  const labels = {
    uninitialized: "Uninitialized",
    detached: "Detached",
    active: "Active",
  } as const
  return labels[status]
}

export function worldFormatTileBounds(bounds: {
  minTileX: number
  maxTileX: number
  minTileZ: number
  maxTileZ: number
}): string {
  return `X ${bounds.minTileX}…${bounds.maxTileX}, Z ${bounds.minTileZ}…${bounds.maxTileZ}`
}

export function worldFormatSpawnTile(tile: {
  tileX: number
  tileZ: number
}): string {
  return `(${tile.tileX}, ${tile.tileZ})`
}

export function worldFormatSpawnRejectReasons(
  reasons: readonly string[]
): string {
  if (reasons.length === 0) {
    return "—"
  }
  return reasons.join(", ")
}

export function worldFormatFloorCoverage(coverage: {
  playableTileCount: number
  floorOccupiedTileCount: number
}): string {
  return `${coverage.floorOccupiedTileCount} / ${coverage.playableTileCount} tiles`
}

export function worldFormatBlockDistributionSummary(
  entries: readonly { blockId: string; count: number }[]
): string {
  if (entries.length === 0) {
    return "—"
  }
  return entries.map((e) => `${e.blockId}: ${e.count}`).join(", ")
}
