import { VOXEL_BLOCK_BY_ID, type VoxelBlockId } from "@modules/voxel"
import { worldDerivePlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import { WORLD_LAYOUT } from "@modules/world/world.constants"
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
  if (typeof value !== "number" || !Number.isInteger(value)) {
    issues.push(issue(path, "Expected integer"))
    return null
  }
  return value
}

function readLayout(
  value: unknown,
  issues: WorldSessionDocumentValidationIssue[]
): WorldSessionDocument["layout"] | null {
  if (!isRecord(value)) {
    issues.push(issue("layout", "Expected object"))
    return null
  }
  const widthMeters = readInteger(
    value.widthMeters,
    "layout.widthMeters",
    issues
  )
  const depthMeters = readInteger(
    value.depthMeters,
    "layout.depthMeters",
    issues
  )
  const tileSizeMeters = value.tileSizeMeters
  const gridElevationMeters = value.gridElevationMeters
  const gridVisible = value.gridVisible
  if (
    typeof tileSizeMeters !== "number" ||
    typeof gridElevationMeters !== "number"
  ) {
    issues.push(issue("layout", "Invalid layout metrics"))
  }
  if (typeof gridVisible !== "boolean") {
    issues.push(issue("layout.gridVisible", "Expected boolean"))
  }
  if (
    widthMeters !== WORLD_LAYOUT.widthMeters ||
    depthMeters !== WORLD_LAYOUT.depthMeters ||
    tileSizeMeters !== WORLD_LAYOUT.tileSizeMeters ||
    gridElevationMeters !== WORLD_LAYOUT.gridElevationMeters ||
    gridVisible !== WORLD_LAYOUT.gridVisible
  ) {
    issues.push(
      issue("layout", "Layout must match WORLD_LAYOUT for this build")
    )
  }
  return {
    widthMeters: WORLD_LAYOUT.widthMeters,
    depthMeters: WORLD_LAYOUT.depthMeters,
    tileSizeMeters: WORLD_LAYOUT.tileSizeMeters,
    gridElevationMeters: WORLD_LAYOUT.gridElevationMeters,
    gridVisible: WORLD_LAYOUT.gridVisible,
  }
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
  const expected = worldDerivePlayableTileBounds()
  if (
    minTileX !== expected.minTileX ||
    maxTileX !== expected.maxTileX ||
    minTileZ !== expected.minTileZ ||
    maxTileZ !== expected.maxTileZ
  ) {
    issues.push(
      issue("playableTileBounds", "Bounds must match derived playable bounds")
    )
  }
  return expected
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

function readCells(
  value: unknown,
  issues: WorldSessionDocumentValidationIssue[]
): WorldSessionDocumentCell[] | null {
  if (!Array.isArray(value)) {
    issues.push(issue("occupiedCells", "Expected array"))
    return null
  }
  const cells: WorldSessionDocumentCell[] = []
  const seen = new Set<string>()
  for (let index = 0; index < value.length; index += 1) {
    const entry = value[index]
    const base = `occupiedCells[${index}]`
    if (!isRecord(entry)) {
      issues.push(issue(base, "Expected object"))
      continue
    }
    const cellX = readInteger(entry.cellX, `${base}.cellX`, issues)
    const cellY = readInteger(entry.cellY, `${base}.cellY`, issues)
    const cellZ = readInteger(entry.cellZ, `${base}.cellZ`, issues)
    const blockId = entry.blockId
    if (typeof blockId !== "string" || !(blockId in VOXEL_BLOCK_BY_ID)) {
      issues.push(issue(`${base}.blockId`, "Unknown block id"))
      continue
    }
    if (blockId === "air") {
      issues.push(issue(`${base}.blockId`, "Air cells must not be stored"))
      continue
    }
    if (cellX === null || cellY === null || cellZ === null) {
      continue
    }
    const key = `${cellX},${cellY},${cellZ}`
    if (seen.has(key)) {
      issues.push(issue(base, "Duplicate cell"))
      continue
    }
    seen.add(key)
    cells.push({ cellX, cellY, cellZ, blockId: blockId as VoxelBlockId })
  }
  cells.sort(
    (a, b) => a.cellY - b.cellY || a.cellZ - b.cellZ || a.cellX - b.cellX
  )
  return cells
}

export function worldValidateSessionDocument(
  raw: unknown
): WorldSessionDocumentValidationResult {
  const issues: WorldSessionDocumentValidationIssue[] = []
  if (!isRecord(raw)) {
    return { valid: false, issues: [issue("$", "Expected object")] }
  }

  if (raw.version !== WORLD_SESSION_DOCUMENT_VERSION) {
    issues.push(
      issue("version", `Expected version ${WORLD_SESSION_DOCUMENT_VERSION}`)
    )
  }

  const layout = readLayout(raw.layout, issues)
  const playableTileBounds = readBounds(raw.playableTileBounds, issues)
  const configuredSpawnTile = readSpawn(raw.configuredSpawnTile, issues)
  const occupiedCells = readCells(raw.occupiedCells, issues)

  if (
    issues.length > 0 ||
    !layout ||
    !playableTileBounds ||
    !configuredSpawnTile ||
    !occupiedCells
  ) {
    return { valid: false, issues }
  }

  return {
    valid: true,
    document: {
      version: WORLD_SESSION_DOCUMENT_VERSION,
      layout,
      playableTileBounds,
      configuredSpawnTile,
      occupiedCells,
    },
  }
}
