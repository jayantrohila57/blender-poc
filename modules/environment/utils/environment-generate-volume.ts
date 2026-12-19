import type {
  EnvironmentGenerationDiagnostics,
  EnvironmentGenerationProgress,
  EnvironmentGenerationResult,
  EnvironmentWorldGenerationConfig,
} from "@modules/environment/environment-world-generation.types"
import { environmentBoundsFromConfig } from "@modules/environment/utils/environment-bounds-from-config"
import { environmentEnumerateTiles } from "@modules/environment/utils/environment-enumerate-tiles"
import { environmentGenerateTile } from "@modules/environment/utils/environment-generate-tile"
import { createWorldVoxelVolume, type WorldVoxelVolume } from "@modules/world"
export type EnvironmentIncrementalGenerationOptions = Readonly<{
  tilesPerBatch: number
  onProgress?: (progress: EnvironmentGenerationProgress) => void
  yieldFn?: () => Promise<void>
}>

const defaultYield = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, 0)
  })

function buildDiagnostics(
  config: EnvironmentWorldGenerationConfig,
  volume: WorldVoxelVolume,
  tilesGenerated: number,
  structuresPlaced: number,
  waterCellsPlaced: number,
  started: number
): EnvironmentGenerationDiagnostics {
  const blockCounts: Record<string, number> = {}
  for (const [blockId, count] of volume.getStoredBlockCounts()) {
    blockCounts[blockId] = count
  }
  return {
    seed: config.seed,
    bounds: environmentBoundsFromConfig(config),
    tilesGenerated,
    structuresPlaced,
    waterCellsPlaced,
    durationMs: Math.round(performance.now() - started),
    blockCounts,
  }
}

export function environmentGenerateVolumeSync(
  config: EnvironmentWorldGenerationConfig
): { volume: WorldVoxelVolume; result: EnvironmentGenerationResult } {
  const volume = createWorldVoxelVolume()
  const tiles = environmentEnumerateTiles(config)
  const started = performance.now()
  const chunkKeys = new Set<string>()
  let structuresPlaced = 0
  let waterCellsPlaced = 0

  volume.batch(() => {
    for (const tile of tiles) {
      const stats = environmentGenerateTile(volume, config, tile)
      structuresPlaced += stats.structuresPlaced
      waterCellsPlaced += stats.waterCellsPlaced
      for (const key of stats.chunkKeys) chunkKeys.add(key)
    }
  })

  for (const key of chunkKeys) volume.setChunkLoaded(key, true)

  return {
    volume,
    result: {
      diagnostics: buildDiagnostics(
        config,
        volume,
        tiles.length,
        structuresPlaced,
        waterCellsPlaced,
        started
      ),
    },
  }
}

export async function environmentGenerateVolumeIncremental(
  config: EnvironmentWorldGenerationConfig,
  options: EnvironmentIncrementalGenerationOptions
): Promise<{ volume: WorldVoxelVolume; result: EnvironmentGenerationResult }> {
  const volume = createWorldVoxelVolume()
  const tiles = environmentEnumerateTiles(config)
  const yieldFn = options.yieldFn ?? defaultYield
  const batchSize = Math.max(1, options.tilesPerBatch)
  const started = performance.now()
  const chunkKeys = new Set<string>()
  let structuresPlaced = 0
  let waterCellsPlaced = 0
  let completed = 0

  while (completed < tiles.length) {
    const slice = tiles.slice(completed, completed + batchSize)
    volume.batch(() => {
      for (const tile of slice) {
        const stats = environmentGenerateTile(volume, config, tile)
        structuresPlaced += stats.structuresPlaced
        waterCellsPlaced += stats.waterCellsPlaced
        for (const key of stats.chunkKeys) chunkKeys.add(key)
      }
    })
    completed += slice.length
    options.onProgress?.({
      tilesTotal: tiles.length,
      tilesCompleted: completed,
      chunksTotal: chunkKeys.size,
      chunksCompleted: chunkKeys.size,
      elapsedMs: Math.round(performance.now() - started),
    })
    await yieldFn()
  }

  for (const key of chunkKeys) volume.setChunkLoaded(key, true)

  return {
    volume,
    result: {
      diagnostics: buildDiagnostics(
        config,
        volume,
        tiles.length,
        structuresPlaced,
        waterCellsPlaced,
        started
      ),
    },
  }
}
