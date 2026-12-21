import {
  VOXEL_BLOCK_BY_ID,
  VOXEL_UNIT,
  type VoxelMaterialId,
} from "@modules/voxel"
import type { WorldVoxelVolume } from "@modules/world"
import type {
  ShowcaseDefinition,
  ShowcaseModeId,
  ShowcaseRenderDiagnostics,
  ShowcaseSceneStatistics,
  ShowcaseStatisticRow,
} from "../contracts/showcase.types"
import { showcaseResolvePrimaryBlock } from "../scenes/showcase-resolve-primary-block"
import { showcaseComputeSceneBounds } from "../scenes/showcase-scene-bounds"

function formatMeters(value: number, digits = 1): string {
  return `${value.toFixed(digits).replace(/\.0$/, "")} m`
}

function formatArea(squareMeters: number): string {
  return `${Math.round(squareMeters)} m²`
}

function formatCount(value: number): string {
  return value.toLocaleString("en-US")
}

function materialDistributionRows(
  volume: WorldVoxelVolume
): ShowcaseStatisticRow[] {
  const counts = new Map<VoxelMaterialId, number>()
  volume.forEachOccupiedCell((_cell, blockId) => {
    const materialId = VOXEL_BLOCK_BY_ID[blockId].visual.materialId
    counts.set(materialId, (counts.get(materialId) ?? 0) + 1)
  })
  return Array.from(counts.entries())
    .sort((left, right) => right[1] - left[1])
    .slice(0, 6)
    .map(([materialId, count]) => ({
      id: `material-${materialId}`,
      label: materialId.replace(/^voxel-/, ""),
      value: formatCount(count),
    }))
}

export function showcaseComputeStatistics(
  definition: ShowcaseDefinition,
  mode: ShowcaseModeId,
  volume: WorldVoxelVolume,
  diagnostics?: ShowcaseRenderDiagnostics
): ShowcaseSceneStatistics {
  const bounds = showcaseComputeSceneBounds(volume)
  const primary = showcaseResolvePrimaryBlock(definition.target)
  let blockCount = 0
  let primaryCount = 0
  let waterCount = 0
  let vegetationCount = 0
  let structureCount = 0

  volume.forEachOccupiedCell((_cell, blockId) => {
    blockCount++
    if (blockId === primary) primaryCount++
    const block = VOXEL_BLOCK_BY_ID[blockId]
    if (block.gameplay.water) waterCount++
    if (blockId === "leaves" || blockId === "flower" || blockId === "wood") {
      vegetationCount++
    }
    if (blockId === "platform" || blockId === "stone") structureCount++
  })

  const tile = VOXEL_UNIT.tileSizeMeters
  const rows: ShowcaseStatisticRow[] = []

  if (bounds) {
    const volumeM3 = bounds.spanX * bounds.spanY * bounds.spanZ * tile ** 3
    const footprintM2 = bounds.spanX * bounds.spanZ * tile ** 2

    if (mode === "individual") {
      rows.push(
        {
          id: "width",
          label: "Width",
          value: formatMeters(bounds.spanX * tile),
        },
        {
          id: "height",
          label: "Height",
          value: formatMeters(bounds.spanY * tile),
        },
        {
          id: "depth",
          label: "Depth",
          value: formatMeters(bounds.spanZ * tile),
        },
        { id: "volume", label: "Volume", value: formatMeters(volumeM3) },
        { id: "blocks", label: "Block count", value: formatCount(blockCount) },
        {
          id: "materials",
          label: "Material count",
          value: formatCount(materialDistributionRows(volume).length),
        }
      )
    } else if (mode === "surface") {
      const tiles = primaryCount
      rows.push(
        { id: "tiles", label: "Tiles", value: formatCount(tiles) },
        {
          id: "surface-area",
          label: "Surface area",
          value: formatArea(tiles * tile ** 2),
        },
        {
          id: "coverage",
          label: "Material coverage",
          value: `${Math.round((primaryCount / blockCount) * 100)}%`,
        },
        {
          id: "footprint",
          label: "Scene footprint",
          value: formatArea(footprintM2),
        },
        {
          id: "exposed",
          label: "Exposed surface area",
          value: formatArea(primaryCount * tile ** 2),
        }
      )
    } else if (mode === "terrain") {
      rows.push(
        {
          id: "min-elevation",
          label: "Minimum elevation",
          value: formatMeters(bounds.minCellY * tile),
        },
        {
          id: "max-elevation",
          label: "Maximum elevation",
          value: formatMeters((bounds.maxCellY + 1) * tile),
        },
        {
          id: "elevation-diff",
          label: "Elevation difference",
          value: formatMeters(bounds.spanY * tile),
        },
        { id: "blocks", label: "Block count", value: formatCount(blockCount) },
        {
          id: "surface-area",
          label: "Surface area",
          value: formatArea(footprintM2),
        },
        {
          id: "volume",
          label: "Occupied volume",
          value: formatMeters(volumeM3),
        }
      )
      rows.push(...materialDistributionRows(volume))
    } else if (mode === "structure") {
      rows.push(
        {
          id: "width",
          label: "Width",
          value: formatMeters(bounds.spanX * tile),
        },
        {
          id: "height",
          label: "Height",
          value: formatMeters(bounds.spanY * tile),
        },
        {
          id: "depth",
          label: "Depth",
          value: formatMeters(bounds.spanZ * tile),
        },
        { id: "blocks", label: "Block count", value: formatCount(blockCount) },
        {
          id: "volume",
          label: "Occupied volume",
          value: formatMeters(volumeM3),
        }
      )
      rows.push(...materialDistributionRows(volume))
    } else {
      rows.push(
        {
          id: "dimensions",
          label: "Scene dimensions",
          value: `${formatMeters(bounds.spanX * tile)} × ${formatMeters(bounds.spanY * tile)} × ${formatMeters(bounds.spanZ * tile)}`,
        },
        {
          id: "blocks",
          label: "Total block count",
          value: formatCount(blockCount),
        },
        {
          id: "structures",
          label: "Structure count",
          value: formatCount(structureCount),
        },
        {
          id: "vegetation",
          label: "Vegetation count",
          value: formatCount(vegetationCount),
        },
        {
          id: "water",
          label: "Water coverage",
          value: `${Math.round((waterCount / blockCount) * 100)}%`,
        }
      )
      rows.push(...materialDistributionRows(volume))
    }
  } else {
    rows.push({ id: "blocks", label: "Block count", value: "0" })
  }

  const diagnosticRows: ShowcaseStatisticRow[] | undefined = diagnostics
    ? [
        {
          id: "triangles",
          label: "Triangle count",
          value: formatCount(diagnostics.triangleCount),
        },
        {
          id: "draw-calls",
          label: "Draw calls",
          value: formatCount(diagnostics.drawCallCount),
        },
        {
          id: "instances",
          label: "Visible cells",
          value: formatCount(diagnostics.visibleCellCount),
        },
        {
          id: "mesh-ms",
          label: "Scene generation",
          value: `${diagnostics.meshMs.toFixed(1)} ms`,
        },
      ]
    : undefined

  return { rows, diagnostics: diagnosticRows }
}
