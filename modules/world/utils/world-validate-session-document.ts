import {
  VOXEL_BLOCK,
  VOXEL_BLOCK_BY_ID,
  type VoxelBlockId,
  voxelChunkCoord,
  voxelChunkKey,
} from "@modules/voxel"
import {
  type WorldPlayableTileBounds,
  worldAreValidPlayableBounds,
  worldIsValidCoordinate,
  worldLayoutForBounds,
} from "@modules/world/utils/world-derive-playable-tile-bounds"
import { WORLD_SESSION_LIMITS } from "@modules/world/world.constants"
import {
  WORLD_SESSION_DOCUMENT_VERSION,
  type WorldSessionDocument,
  type WorldSessionDocumentCell,
} from "@modules/world/world-session-document.types"

export type WorldSessionDocumentValidationIssue = {
  path: string
  message: string
}

export type WorldSessionDocumentValidationResult =
  | { valid: true; document: WorldSessionDocument }
  | { valid: false; issues: WorldSessionDocumentValidationIssue[] }

function issue(
  path: string,
  message: string
): WorldSessionDocumentValidationIssue {
  return { path, message }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function readInteger(
  value: unknown,
  path: string,
  issues: WorldSessionDocumentValidationIssue[]
): number | null {
  if (typeof value !== "number" || !worldIsValidCoordinate(value)) {
    issues.push(
      issue(
        path,
        `Expected integer within ±${WORLD_SESSION_LIMITS.maxCoordinate}`
      )
    )
    return null
  }
  return value
}

function readLayout(
  value: unknown,
  bounds: WorldPlayableTileBounds,
  issues: WorldSessionDocumentValidationIssue[]
): WorldSessionDocument["layout"] | null {
  if (!isRecord(value)) {
    issues.push(issue("layout", "Expected object"))
    return null
  }
  const expected = worldLayoutForBounds(bounds)
  for (const [key, metric] of Object.entries(expected)) {
    if (value[key] !== metric) {
      issues.push(
        issue(`layout.${key}`, "Layout must match bounds and game metrics")
      )
    }
  }
  return expected
}

function readBounds(
  value: unknown,
  issues: WorldSessionDocumentValidationIssue[]
): WorldSessionDocument["playableTileBounds"] | null {
  if (!isRecord(value)) {
    issues.push(issue("playableTileBounds", "Expected object"))
    return null
  }
  const minTileX = readInteger(
    value.minTileX,
    "playableTileBounds.minTileX",
    issues
  )
  const maxTileX = readInteger(
    value.maxTileX,
    "playableTileBounds.maxTileX",
    issues
  )
  const minTileZ = readInteger(
    value.minTileZ,
    "playableTileBounds.minTileZ",
    issues
  )
  const maxTileZ = readInteger(
    value.maxTileZ,
    "playableTileBounds.maxTileZ",
    issues
  )
  if (
    minTileX === null ||
    maxTileX === null ||
    minTileZ === null ||
    maxTileZ === null
  ) {
    return null
  }
  const bounds = { minTileX, maxTileX, minTileZ, maxTileZ }
  if (!worldAreValidPlayableBounds(bounds)) {
    issues.push(issue("playableTileBounds", "Invalid bounds range"))
    return null
  }
  return bounds
}

function readSpawn(
  value: unknown,
  issues: WorldSessionDocumentValidationIssue[]
): WorldSessionDocument["configuredSpawnTile"] | null {
  if (!isRecord(value)) {
    issues.push(issue("configuredSpawnTile", "Expected object"))
    return null
  }
  const tileX = readInteger(value.tileX, "configuredSpawnTile.tileX", issues)
  const tileZ = readInteger(value.tileZ, "configuredSpawnTile.tileZ", issues)
  if (tileX === null || tileZ === null) {
    return null
  }
  return { tileX, tileZ }
}

function readCell(
  entry: unknown,
  base: string,
  issues: WorldSessionDocumentValidationIssue[]
): WorldSessionDocumentCell | null {
  if (!isRecord(entry)) {
    issues.push(issue(base, "Expected object"))
    return null
  }
  const cellX = readInteger(entry.cellX, `${base}.cellX`, issues)
  const cellY = readInteger(entry.cellY, `${base}.cellY`, issues)
  const cellZ = readInteger(entry.cellZ, `${base}.cellZ`, issues)
  if (cellX === null || cellY === null || cellZ === null) return null
  const blockId = entry.blockId
  if (
    typeof blockId !== "string" ||
    !Object.hasOwn(VOXEL_BLOCK_BY_ID, blockId)
  ) {
    issues.push(issue(`${base}.blockId`, "Unknown block id"))
    return null
  }
  if (blockId === VOXEL_BLOCK.AIR) {
    issues.push(issue(`${base}.blockId`, "Air cells must not be stored"))
    return null
  }
  return { cellX, cellY, cellZ, blockId: blockId as VoxelBlockId }
}

function readCells(
  value: unknown,
  chunks: Set<string>,
  issues: WorldSessionDocumentValidationIssue[]
): WorldSessionDocumentCell[] | null {
  if (
    !Array.isArray(value) ||
    !value.length ||
    value.length > WORLD_SESSION_LIMITS.maxCells
  ) {
    issues.push(
      issue(
        "occupiedCells",
        `Expected 1 to ${WORLD_SESSION_LIMITS.maxCells} cells`
      )
    )
    return null
  }
  const cells: WorldSessionDocumentCell[] = []
  for (let index = 0; index < value.length; index += 1) {
    const base = `occupiedCells[${index}]`
    const cell = readCell(value[index], base, issues)
    if (!cell) return null
    chunks.add(voxelChunkKey(voxelChunkCoord(cell)))
    if (chunks.size > WORLD_SESSION_LIMITS.maxChunks) {
      issues.push(issue(base, "Too many distinct chunks"))
      return null
    }
    cells.push(cell)
  }
  const compare = (a: WorldSessionDocumentCell, b: WorldSessionDocumentCell) =>
    a.cellY - b.cellY || a.cellZ - b.cellZ || a.cellX - b.cellX
  cells.sort(compare)
  // Canonical order also exposes duplicates without a million-entry key set.
  let previous: WorldSessionDocumentCell | undefined
  for (const cell of cells) {
    if (previous && compare(previous, cell) === 0) {
      issues.push(issue("occupiedCells", "Duplicate cell"))
      return null
    }
    previous = cell
  }
  return cells
}

function readUnloadedChunks(
  value: unknown,
  chunks: Set<string>,
  issues: WorldSessionDocumentValidationIssue[]
): string[] {
  if (value === undefined) return []
  if (!Array.isArray(value) || value.length > chunks.size) {
    issues.push(issue("unloadedChunkKeys", "Invalid chunk list"))
    return []
  }
  const unloaded: string[] = []
  for (const key of value) {
    if (typeof key !== "string" || !chunks.delete(key)) {
      issues.push(issue("unloadedChunkKeys", "Unknown or duplicate chunk key"))
      return []
    }
    unloaded.push(key)
  }
  return unloaded
}

export function worldValidateSessionDocument(
  raw: unknown
): WorldSessionDocumentValidationResult {
  const issues: WorldSessionDocumentValidationIssue[] = []
  if (!isRecord(raw)) {
    return { valid: false, issues: [issue("$", "Expected object")] }
  }

  if (
    !Object.hasOwn(raw, "version") ||
    raw.version !== WORLD_SESSION_DOCUMENT_VERSION
  ) {
    return {
      valid: false,
      issues: [
        issue("version", `Expected version ${WORLD_SESSION_DOCUMENT_VERSION}`),
      ],
    }
  }

  const playableTileBounds = readBounds(raw.playableTileBounds, issues)
  if (!playableTileBounds) return { valid: false, issues }
  const layout = readLayout(raw.layout, playableTileBounds, issues)
  const configuredSpawnTile = readSpawn(raw.configuredSpawnTile, issues)
  if (issues.length > 0 || !layout || !configuredSpawnTile) {
    return { valid: false, issues }
  }

  const chunks = new Set<string>()
  const occupiedCells = readCells(raw.occupiedCells, chunks, issues)
  if (!occupiedCells) return { valid: false, issues }
  const unloadedChunkKeys = readUnloadedChunks(
    raw.unloadedChunkKeys,
    chunks,
    issues
  )
  if (issues.length > 0) return { valid: false, issues }

  return {
    valid: true,
    document: {
      version: WORLD_SESSION_DOCUMENT_VERSION,
      layout,
      playableTileBounds,
      configuredSpawnTile,
      occupiedCells,
      ...(unloadedChunkKeys.length ? { unloadedChunkKeys } : {}),
    },
  }
}
