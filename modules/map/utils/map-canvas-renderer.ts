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
  MapPlayerTracking,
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
  const base = cell.surfaceColor ?? configuration.voidColor
  if (cell.kind === "water") return configuration.waterTint
  if (cell.elevationYMeters === null) return base
  const delta =
    (cell.elevationYMeters - elevationBaseline) / VOXEL_UNIT.cubeFootprintMeters
  return mapShadeHexColor(base, delta, configuration.elevationShadeStrength)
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
  ctx.strokeStyle = "rgba(120, 200, 255, 0.85)"
  ctx.lineWidth = 2
  ctx.strokeRect(
    offsetX + centerCol * tilePx - halfW,
    offsetY + centerRow * tilePx - halfD,
    halfW * 2,
    halfD * 2
  )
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
    const radiusPx = configuration.markerBaseRadiusPx + marker.priority
    ctx.fillStyle = marker.color
    ctx.beginPath()
    ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2)
    ctx.fill()
    if (layers.labels) {
      ctx.fillStyle = "#ffffff"
      ctx.font = `${Math.max(10, tilePx * 0.7)}px sans-serif`
      ctx.textAlign = "center"
      ctx.fillText(marker.icon, cx, cy + tilePx * 0.2)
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
  ctx.beginPath()
  ctx.moveTo(0, -tilePx * 0.35)
  ctx.lineTo(tilePx * 0.25, tilePx * 0.3)
  ctx.lineTo(-tilePx * 0.25, tilePx * 0.3)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function mapPaintCardinals(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  layout: MapLayout
) {
  const { mapWidthPx, offsetX, offsetY } = layout
  ctx.fillStyle = "rgba(255,255,255,0.75)"
  ctx.font = "11px sans-serif"
  ctx.textAlign = "center"
  ctx.fillText(MAP_NORTH_LABEL, width / 2, offsetY + 12)
  ctx.fillText("+X", offsetX + mapWidthPx - 16, height / 2)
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
  ctx.fillStyle = "#111418"
  ctx.fillRect(0, 0, width, height)

  const elevationBaseline = player
    ? (getCell(player.tile.tileX, player.tile.tileZ).elevationYMeters ?? 0)
    : 0

  if (layers.terrain) {
    mapPaintTerrain(ctx, input, layout, elevationBaseline)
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
  if (layers.labels) {
    mapPaintCardinals(ctx, width, height, layout)
  }

  return performance.now() - start
}
