import {
  VOXEL_BLOCK_BY_ID,
  VOXEL_FACE_IDS,
  VOXEL_UNIT,
  type VoxelMaterialId,
  voxelCellNeighbor,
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

export function showcaseComputeStatistics(
  definition: ShowcaseDefinition,
  _mode: ShowcaseModeId,
  volume: WorldVoxelVolume,
  diagnostics?: ShowcaseRenderDiagnostics
): ShowcaseSceneStatistics {
  const bounds = showcaseComputeSceneBounds(volume)
  const primary = showcaseResolvePrimaryBlock(definition.target)
  const materials = new Set<VoxelMaterialId>()
  const footprint = new Set<string>()
  let total = 0
  let selected = 0
  let exposedFaces = 0
  volume.forEachOccupiedCell((cell, blockId) => {
    total++
    if (blockId === primary) selected++
    materials.add(VOXEL_BLOCK_BY_ID[blockId].visual.materialId)
    footprint.add(`${cell.cellX},${cell.cellZ}`)
    for (const face of VOXEL_FACE_IDS) {
      if (volume.getBlockId(voxelCellNeighbor(cell, face)) === "air")
        exposedFaces++
    }
  })
  const unit = VOXEL_UNIT.tileSizeMeters
  const rows: ShowcaseStatisticRow[] = [
    {
      id: "total",
      label: "Scene blocks",
      value: total.toLocaleString("en-US"),
    },
    {
      id: "selected",
      label: "Selected asset blocks",
      value: selected.toLocaleString("en-US"),
    },
    { id: "materials", label: "Materials", value: String(materials.size) },
    {
      id: "occupied",
      label: "Occupied volume",
      value: `${total * unit ** 3} m³`,
    },
    {
      id: "footprint",
      label: "Occupied footprint",
      value: `${footprint.size * unit ** 2} m²`,
    },
    {
      id: "exposed",
      label: "Faces adjacent to air",
      value: `${exposedFaces * unit ** 2} m²`,
    },
  ]
  if (bounds)
    rows.unshift({
      id: "bounds",
      label: "Scene bounds",
      value: `${bounds.spanX * unit} × ${bounds.spanY * unit} × ${bounds.spanZ * unit} m`,
    })
  const diagnosticRows: ShowcaseStatisticRow[] | undefined = diagnostics
    ? [
        {
          id: "triangles",
          label: "Triangles",
          value: diagnostics.triangleCount.toLocaleString("en-US"),
        },
        {
          id: "draw-calls",
          label: "Mesh batches",
          value: diagnostics.drawCallCount.toLocaleString("en-US"),
        },
        {
          id: "instances",
          label: "Visible cells",
          value: diagnostics.visibleCellCount.toLocaleString("en-US"),
        },
        {
          id: "mesh-ms",
          label: "Mesh generation",
          value: `${diagnostics.meshMs.toFixed(1)} ms`,
        },
      ]
    : undefined
  return { rows, diagnostics: diagnosticRows }
}
