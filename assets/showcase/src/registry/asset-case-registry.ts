import { VOXEL_BLOCK, type VoxelTileCoord } from "@modules/voxel"
import type { WorldPlayableTileBounds, WorldVoxelVolume } from "@modules/world"
import type {
  ShowcaseDefinition,
  ShowcaseModeId,
  ShowcaseVariantId,
} from "../contracts/showcase.types"
import { showcaseComputeSceneBounds } from "../scenes/showcase-scene-bounds"
import { showcaseBuildSceneVolume } from "../scenes/showcase-scene-builders"
import { SHOWCASE_REGISTRY } from "./showcase-registry"

/** Geometry case identities are stable and independent of the preview camera or lighting. */
export type AssetCase = Readonly<{
  id: string
  assetId: string
  mode: ShowcaseModeId
  variant: ShowcaseVariantId
  label: string
  definition: ShowcaseDefinition
}>

export function assetCaseId(
  assetId: string,
  mode: ShowcaseModeId,
  variant: ShowcaseVariantId
): string {
  return `${assetId}~${mode}~${variant}`
}

const cases = [...SHOWCASE_REGISTRY.values()].flatMap((definition) =>
  definition.modes.flatMap((mode) =>
    mode.variants.map(
      (variant): AssetCase => ({
        id: assetCaseId(definition.assetId, mode.id, variant.id),
        assetId: definition.assetId,
        mode: mode.id,
        variant: variant.id,
        label: `${mode.label} / ${variant.label}`,
        definition,
      })
    )
  )
)

export const ASSET_CASE_REGISTRY: ReadonlyMap<string, AssetCase> = new Map(
  cases.map((entry) => [entry.id, entry])
)

export function assetCaseById(id: string): AssetCase | undefined {
  return ASSET_CASE_REGISTRY.get(id)
}

/** Both the Library and the playable case use exactly the same voxel placements. */
export function assetCaseBuildVolume(entry: AssetCase): WorldVoxelVolume {
  return showcaseBuildSceneVolume({
    definition: entry.definition,
    mode: entry.mode,
    variant: entry.variant,
    gridSize: 10,
  })
}

export type PlayableAssetCase = Readonly<{
  volume: WorldVoxelVolume
  bounds: WorldPlayableTileBounds
  spawn: VoxelTileCoord
  caseBlockCount: number
}>

/** Add a clearly separate entry platform; do not replace any registered case cells. */
export function assetCaseBuildPlayable(entry: AssetCase): PlayableAssetCase {
  const volume = assetCaseBuildVolume(entry)
  const caseBlockCount = volume.createSnapshot().occupiedCells.length
  const scene = showcaseComputeSceneBounds(volume)
  if (!scene) throw new Error("Asset case has no voxel geometry")
  const spawn = { tileX: scene.minCellX - 2, tileZ: 0 }
  const floorY = scene.minCellY - 1
  const minTileZ = Math.min(scene.minCellZ, -1)
  const maxTileZ = Math.max(scene.maxCellZ, 1)
  volume.batch(() => {
    for (let x = scene.minCellX - 3; x < scene.minCellX; x++) {
      for (let z = minTileZ; z <= maxTileZ; z++) {
        volume.placeBlock(
          { cellX: x, cellY: floorY, cellZ: z },
          VOXEL_BLOCK.GRASS
        )
      }
    }
  })
  return {
    volume,
    spawn,
    bounds: {
      minTileX: scene.minCellX - 3,
      maxTileX: scene.maxCellX,
      minTileZ,
      maxTileZ,
    },
    caseBlockCount,
  }
}
