import {
  MAP_MARKER_DEFAULT_COLORS,
  MAP_NORTH_LABEL,
} from "@modules/map/map.constants"
import type {
  MapCameraViewportHint,
  MapCellSample,
  MapConfiguration,
  MapLayerVisibility,
  MapMarker,
  MapMarkerType,
  MapPlayerTracking,
  MapTerrainKind,
} from "@modules/map/map.types"
import {
  mapLocalCellToTile,
  mapTileToLocalCell,
} from "@modules/map/utils/map-coordinates"
import { mapShadeHexColor } from "@modules/map/utils/map-elevation-color"
import type { VoxelTileCoord } from "@modules/voxel"
import { VOXEL_UNIT } from "@modules/voxel"

export type MapCanvasRenderInput = Readonly<{
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  configuration: MapConfiguration
  coverage: number
  centerTile: VoxelTileCoord
  getCell: (tileX: number, tileZ: number) => MapCellSample
  markers: readonly MapMarker[]
  player: MapPlayerTracking | null
  cameraViewport: MapCameraViewportHint
  selectedMarkerId: string | null
  pixelsPerTile: number
}>

type MapLayout = Readonly<{
  radius: number
  tilePx: number
  mapWidthPx: number
  mapHeightPx: number
  offsetX: number
  offsetY: number
}>

function mapComputeLayout(
  width: number,
  height: number,
  coverage: number,
  tilePx: number
): MapLayout {
  const radius = Math.floor(coverage / 2)
  const mapWidthPx = (radius * 2 + 1) * tilePx
  const mapHeightPx = mapWidthPx
  return {
    radius,
    tilePx,
    mapWidthPx,
    mapHeightPx,
    offsetX: Math.floor((width - mapWidthPx) / 2),
    offsetY: Math.floor((height - mapHeightPx) / 2),
  }
}

function resolveTerrainColor(
  cell: MapCellSample,
  configuration: MapConfiguration,
  elevationBaseline: number
): string {
  if (cell.kind === "unloaded") return configuration.unloadedColor
  if (cell.kind === "void") return configuration.voidColor
  if (cell.kind === "gap") return configuration.gapTint
  if (cell.kind === "hazard") return configuration.hazardTint
  if (cell.kind === "water") return configuration.waterTint
  const base = cell.surfaceColor ?? configuration.voidColor
  if (cell.elevationYMeters === null) return base
  const delta =
    (cell.elevationYMeters - elevationBaseline) / VOXEL_UNIT.cubeFootprintMeters
  return mapShadeHexColor(base, delta, configuration.elevationShadeStrength)
}

function walkableKind(kind: MapTerrainKind): boolean {
  return (
    kind === "solid" ||
    kind === "path" ||
    kind === "checkpoint" ||
    kind === "collectible"
  )
}

function mapPaintTerrain(
  ctx: CanvasRenderingContext2D,
  input: MapCanvasRenderInput,
  layout: MapLayout,
  elevationBaseline: number
) {
  const { configuration, centerTile, getCell } = input
  const { radius, tilePx, offsetX, offsetY } = layout
  for (let row = -radius; row <= radius; row++) {
    for (let col = -radius; col <= radius; col++) {
      const tile = mapLocalCellToTile(col, row, centerTile)
      const cell = getCell(tile.tileX, tile.tileZ)
      ctx.fillStyle = resolveTerrainColor(
        cell,
        configuration,
        elevationBaseline
      )
      ctx.fillRect(
        offsetX + (col + radius) * tilePx,
        offsetY + (row + radius) * tilePx,
        tilePx,
        tilePx
      )
    }
  }
}

function edgeElevation(cell: MapCellSample): number {
  return cell.elevationYMeters ?? 0
}

function shouldDrawTerrainEdge(
  cell: MapCellSample,
  neighbor: MapCellSample
): boolean {
  if (cell.kind === "void" || cell.kind === "unloaded") return false
  if (neighbor.kind === "void" || neighbor.kind === "unloaded") return true
  if (cell.kind !== neighbor.kind) return true
  if (cell.topBlockId !== neighbor.topBlockId) return true
  if (
    Math.abs(edgeElevation(cell) - edgeElevation(neighbor)) >
    VOXEL_UNIT.cubeFootprintMeters * 0.2
  )
    return true
  return walkableKind(cell.kind) !== walkableKind(neighbor.kind)
}

function strokeVerticalEdge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tilePx: number
): void {
  ctx.beginPath()
  ctx.moveTo(x + tilePx + 0.5, y)
  ctx.lineTo(x + tilePx + 0.5, y + tilePx)
  ctx.stroke()
}

function strokeHorizontalEdge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tilePx: number
): void {
  ctx.beginPath()
  ctx.moveTo(x, y + tilePx + 0.5)
  ctx.lineTo(x + tilePx, y + tilePx + 0.5)
  ctx.stroke()
}

function mapPaintTerrainEdges(
  ctx: CanvasRenderingContext2D,
  input: MapCanvasRenderInput,
  layout: MapLayout
) {
  const { configuration, centerTile, getCell } = input
  const { radius, tilePx, offsetX, offsetY } = layout
  const alpha = configuration.terrainEdgeOpacity
  if (alpha <= 0) return

  ctx.strokeStyle = `rgba(255,255,255,${alpha})`
  ctx.lineWidth = 1

  for (let row = -radius; row <= radius; row++) {
    for (let col = -radius; col <= radius; col++) {
      const tile = mapLocalCellToTile(col, row, centerTile)
      const cell = getCell(tile.tileX, tile.tileZ)
      if (cell.kind === "void" || cell.kind === "unloaded") continue

      const x = offsetX + (col + radius) * tilePx
      const y = offsetY + (row + radius) * tilePx
      const east = getCell(tile.tileX + 1, tile.tileZ)
      const south = getCell(tile.tileX, tile.tileZ + 1)

      if (shouldDrawTerrainEdge(cell, east)) {
        strokeVerticalEdge(ctx, x, y, tilePx)
      }
      if (shouldDrawTerrainEdge(cell, south)) {
        strokeHorizontalEdge(ctx, x, y, tilePx)
      }
    }
  }
}

function mapPaintGrid(
  ctx: CanvasRenderingContext2D,
  configuration: MapConfiguration,
  layout: MapLayout
) {
  const { radius, tilePx, mapWidthPx, mapHeightPx, offsetX, offsetY } = layout
  ctx.strokeStyle = `rgba(255,255,255,${configuration.gridOpacity})`
  ctx.lineWidth = 1
  for (let index = 0; index <= radius * 2 + 1; index++) {
    const pos = offsetX + index * tilePx + 0.5
    ctx.beginPath()
    ctx.moveTo(pos, offsetY)
    ctx.lineTo(pos, offsetY + mapHeightPx)
    ctx.stroke()
    const rowPos = offsetY + index * tilePx + 0.5
    ctx.beginPath()
    ctx.moveTo(offsetX, rowPos)
    ctx.lineTo(offsetX + mapWidthPx, rowPos)
    ctx.stroke()
  }
}

function mapPaintCamera(
  ctx: CanvasRenderingContext2D,
  cameraViewport: MapCameraViewportHint,
  centerTile: VoxelTileCoord,
  layout: MapLayout
) {
  if (!cameraViewport) return
  const unit = VOXEL_UNIT.cubeFootprintMeters
  const { radius, tilePx, offsetX, offsetY } = layout
  const centerCol =
    cameraViewport.centerWorld.x / unit - 0.5 - centerTile.tileX + radius
  const centerRow =
    centerTile.tileZ - (cameraViewport.centerWorld.z / unit - 0.5) + radius
  const halfW = (cameraViewport.halfWidthMeters / unit) * tilePx
  const halfD = (cameraViewport.halfDepthMeters / unit) * tilePx
  ctx.strokeStyle = "rgba(120, 200, 255, 0.5)"
  ctx.lineWidth = 1
  ctx.strokeRect(
    offsetX + centerCol * tilePx - halfW,
    offsetY + centerRow * tilePx - halfD,
    halfW * 2,
    halfD * 2
  )
}

function mapPaintMarkerGlyph(
  ctx: CanvasRenderingContext2D,
  type: MapMarkerType,
  cx: number,
  cy: number,
  radiusPx: number,
  color: string
) {
  ctx.fillStyle = color
  ctx.strokeStyle = "rgba(0,0,0,0.45)"
  ctx.lineWidth = 1
  switch (type) {
    case "destination":
      ctx.beginPath()
      ctx.moveTo(cx, cy - radiusPx)
      ctx.lineTo(cx + radiusPx, cy + radiusPx * 0.6)
      ctx.lineTo(cx - radiusPx, cy + radiusPx * 0.6)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      return
    case "checkpoint":
      ctx.strokeRect(cx - radiusPx, cy - radiusPx, radiusPx * 2, radiusPx * 2)
      ctx.stroke()
      return
    case "hazard":
      ctx.beginPath()
      ctx.moveTo(cx, cy - radiusPx)
      ctx.lineTo(cx + radiusPx, cy + radiusPx)
      ctx.lineTo(cx - radiusPx, cy + radiusPx)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      return
    case "collectible":
      ctx.beginPath()
      ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      return
    default:
      ctx.beginPath()
      ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
  }
}

function mapPaintMarkers(
  ctx: CanvasRenderingContext2D,
  markers: readonly MapMarker[],
  layers: MapLayerVisibility,
  configuration: MapConfiguration,
  centerTile: VoxelTileCoord,
  layout: MapLayout,
  selectedMarkerId: string | null
) {
  const { radius, tilePx, offsetX, offsetY } = layout
  for (const marker of markers) {
    if (!marker.visible || marker.type === "player") continue
    const { col, row } = mapTileToLocalCell(marker.tile, centerTile)
    if (Math.abs(col) > radius || Math.abs(row) > radius) continue
    const cx = offsetX + (col + radius + 0.5) * tilePx
    const cy = offsetY + (row + radius + 0.5) * tilePx
    const radiusPx = Math.max(
      4,
      configuration.markerBaseRadiusPx + marker.priority * 0.5
    )
    mapPaintMarkerGlyph(ctx, marker.type, cx, cy, radiusPx, marker.color)
    if (layers.labels && marker.icon) {
      ctx.fillStyle = "#f8fafc"
      ctx.font = `bold ${Math.max(8, tilePx * 0.55)}px sans-serif`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(marker.icon, cx, cy)
    }
    if (selectedMarkerId === marker.id) {
      ctx.strokeStyle = "#ffffff"
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(cx, cy, radiusPx + 3, 0, Math.PI * 2)
      ctx.stroke()
    }
  }
}

function mapPaintPlayer(
  ctx: CanvasRenderingContext2D,
  player: MapPlayerTracking,
  centerTile: VoxelTileCoord,
  layout: MapLayout
) {
  const { radius, tilePx, offsetX, offsetY } = layout
  const { col, row } = mapTileToLocalCell(player.tile, centerTile)
  const cx = offsetX + (col + radius + 0.5) * tilePx
  const cy = offsetY + (row + radius + 0.5) * tilePx
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(player.yawRadians)
  ctx.fillStyle = MAP_MARKER_DEFAULT_COLORS.player ?? "#f5d547"
  ctx.strokeStyle = "#0f172a"
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, -tilePx * 0.42)
  ctx.lineTo(tilePx * 0.32, tilePx * 0.36)
  ctx.lineTo(0, tilePx * 0.18)
  ctx.lineTo(-tilePx * 0.32, tilePx * 0.36)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

function mapPaintCardinals(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  layout: MapLayout
) {
  const { offsetX, offsetY, mapWidthPx, mapHeightPx } = layout
  ctx.fillStyle = "rgba(248,250,252,0.82)"
  ctx.font = "10px sans-serif"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(MAP_NORTH_LABEL, width / 2, offsetY + 8)
  ctx.fillText("S", width / 2, offsetY + mapHeightPx - 8)
  ctx.fillText("E", offsetX + mapWidthPx - 10, height / 2)
  ctx.fillText("W", offsetX + 10, height / 2)
}

export function mapRenderToCanvas(input: MapCanvasRenderInput): number {
  const start = performance.now()
  const {
    ctx,
    width,
    height,
    configuration,
    coverage,
    centerTile,
    getCell,
    markers,
    player,
    cameraViewport,
    selectedMarkerId,
    pixelsPerTile,
  } = input
  const layers = configuration.layerVisibility
  const layout = mapComputeLayout(width, height, coverage, pixelsPerTile)

  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = configuration.voidColor
  ctx.fillRect(0, 0, width, height)

  const elevationBaseline = player
    ? (getCell(player.tile.tileX, player.tile.tileZ).elevationYMeters ?? 0)
    : 0

  if (layers.terrain) {
    mapPaintTerrain(ctx, input, layout, elevationBaseline)
    mapPaintTerrainEdges(ctx, input, layout)
  }
  if (layers.grid && configuration.gridOpacity > 0) {
    mapPaintGrid(ctx, configuration, layout)
  }
  if (layers.camera) {
    mapPaintCamera(ctx, cameraViewport, centerTile, layout)
  }
  if (layers.markers) {
    mapPaintMarkers(
      ctx,
      markers,
      layers,
      configuration,
      centerTile,
      layout,
      selectedMarkerId
    )
  }
  if (layers.player && player) {
    mapPaintPlayer(ctx, player, centerTile, layout)
  }
  if (configuration.showCardinals || layers.labels) {
    mapPaintCardinals(ctx, width, height, layout)
  }

  return performance.now() - start
}
