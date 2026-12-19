import type { VoxelBlockId, VoxelCellCoord } from "@modules/voxel"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

type EditOperation = {
  cell: VoxelCellCoord
  before: VoxelBlockId
  after: VoxelBlockId
}

const undoStack: EditOperation[] = []
const redoStack: EditOperation[] = []

export function worldEditRecord(
  cell: VoxelCellCoord,
  before: VoxelBlockId,
  after: VoxelBlockId
): void {
  if (before === after) return
  undoStack.push({ cell, before, after })
  redoStack.length = 0
  if (undoStack.length > 128) undoStack.shift()
}

export function worldEditUndo(session: WorldGameSession): boolean {
  const op = undoStack.pop()
  if (!op) return false
  session.volume.replaceBlock(op.cell, op.before)
  redoStack.push(op)
  return true
}

export function worldEditRedo(session: WorldGameSession): boolean {
  const op = redoStack.pop()
  if (!op) return false
  session.volume.replaceBlock(op.cell, op.after)
  undoStack.push(op)
  return true
}

export function worldEditClearHistory(): void {
  undoStack.length = 0
  redoStack.length = 0
}
