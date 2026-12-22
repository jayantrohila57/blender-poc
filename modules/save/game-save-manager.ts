import {
  GAME_SAVE_VERSION,
  type GameSaveBackup,
  type GameSaveSnapshot,
  type GameSaveSummary,
  type LoadedGameSave,
} from "./game-save.types"
import { gameValidateSnapshot } from "./game-save-codec"
import { gameSaveDatabase } from "./game-save-database"

function cleanName(value: string) {
  const name = value.trim()
  if (!name || name.length > 48)
    throw new Error("Choose a save name between 1 and 48 characters.")
  return name
}
export async function gameListSaves(): Promise<GameSaveSummary[]> {
  return await gameSaveDatabase().saves.orderBy("updatedAt").reverse().toArray()
}
export async function gameCreateSave(
  name: string,
  levelId: string
): Promise<GameSaveSummary> {
  const now = Date.now()
  const summary: GameSaveSummary = {
    id: crypto.randomUUID(),
    name: cleanName(name),
    levelId,
    createdAt: now,
    updatedAt: now,
    revision: 0,
    activeSnapshotId: null,
    previousSnapshotId: null,
  }
  await gameSaveDatabase().saves.add(summary)
  return summary
}
export async function gameLoadSave(id: string): Promise<LoadedGameSave> {
  const db = gameSaveDatabase()
  return await db.transaction("r", db.saves, db.snapshots, async () => {
    const summary = await db.saves.get(id)
    if (!summary) throw new Error("This save does not exist.")
    if (summary.activeSnapshotId === null)
      return { summary, snapshot: null, recovered: false }
    const active = await readCheckpoint(
      summary,
      summary.activeSnapshotId,
      false
    )
    if (active) return active
    const previous = await readCheckpoint(
      summary,
      summary.previousSnapshotId,
      true
    )
    if (previous) return previous
    throw new Error(
      "No valid checkpoint could be loaded. Your original save has not been changed."
    )
  })
}
async function readCheckpoint(
  summary: GameSaveSummary,
  key: string | null,
  recovered: boolean
): Promise<LoadedGameSave | null> {
  if (!key) return null
  const record = await gameSaveDatabase().snapshots.get([summary.id, key])
  if (!record) return null
  try {
    const levelId = recovered ? record.data.levelId : summary.levelId
    const snapshot = gameValidateSnapshot(record.data, levelId)
    return { summary: { ...summary, levelId }, snapshot, recovered }
  } catch {
    return null
  }
}

async function assertSaveRegion(
  current: GameSaveSummary,
  levelId: string,
  recovered: boolean
) {
  if (current.levelId === levelId) return
  const previous =
    recovered && current.previousSnapshotId
      ? await gameSaveDatabase().snapshots.get([
          current.id,
          current.previousSnapshotId,
        ])
      : null
  if (!previous || previous.data.levelId !== levelId)
    throw new Error("Cannot save into a different region.")
  gameValidateSnapshot(previous.data, levelId)
}
/** Atomic optimistic revision check; never overwrite another tab's changes. */
export async function gameSaveCheckpoint(
  id: string,
  expectedRevision: number,
  data: GameSaveSnapshot,
  recovered = false
): Promise<GameSaveSummary> {
  const db = gameSaveDatabase()
  const validated = gameValidateSnapshot(data, data.levelId)
  return await db.transaction("rw", db.saves, db.snapshots, async () => {
    const current = await db.saves.get(id)
    if (!current) throw new Error("This save was removed.")
    if (current.revision !== expectedRevision)
      throw new Error(
        "This save changed in another tab. Return to the menu and reload it."
      )
    await assertSaveRegion(current, validated.levelId, recovered)
    const now = Date.now(),
      snapshotId = crypto.randomUUID()
    await db.snapshots.add({
      saveId: id,
      snapshotId,
      createdAt: now,
      data: validated,
    })
    const summary = {
      ...current,
      levelId: validated.levelId,
      updatedAt: now,
      revision: current.revision + 1,
      activeSnapshotId: snapshotId,
      previousSnapshotId: recovered
        ? current.previousSnapshotId
        : current.activeSnapshotId,
    }
    await db.saves.put(summary)
    if (
      !recovered &&
      current.previousSnapshotId &&
      current.previousSnapshotId !== summary.previousSnapshotId
    )
      await db.snapshots.delete([id, current.previousSnapshotId])
    return summary
  })
}
/** Atomically preserve the completed region and start the next one under the same save ID. */
export async function gameAdvanceRegion(
  id: string,
  revision: number,
  source: GameSaveSnapshot,
  destination: GameSaveSnapshot
): Promise<GameSaveSummary> {
  const db = gameSaveDatabase()
  const previous = gameValidateSnapshot(source, source.levelId)
  const next = gameValidateSnapshot(destination, destination.levelId)
  if (
    previous.levelId === next.levelId ||
    !previous.objectives.length ||
    !previous.objectives.every((entry) => entry.completed)
  )
    throw new Error("Complete the current chapter first.")
  return await db.transaction("rw", db.saves, db.snapshots, async () => {
    const current = await db.saves.get(id)
    if (
      !current ||
      current.revision !== revision ||
      current.levelId !== source.levelId
    )
      throw new Error("Adventure changed; reload before continuing.")
    const now = Date.now()
    const previousSnapshotId = crypto.randomUUID()
    const activeSnapshotId = crypto.randomUUID()
    await db.snapshots.bulkAdd([
      {
        saveId: id,
        snapshotId: previousSnapshotId,
        createdAt: now,
        data: previous,
      },
      { saveId: id, snapshotId: activeSnapshotId, createdAt: now, data: next },
    ])
    const summary = {
      ...current,
      levelId: next.levelId,
      revision: current.revision + 1,
      updatedAt: now,
      activeSnapshotId,
      previousSnapshotId,
    }
    await db.saves.put(summary)
    for (const key of [current.activeSnapshotId, current.previousSnapshotId])
      if (key) await db.snapshots.delete([id, key])
    return summary
  })
}
export async function gameRenameSave(id: string, name: string): Promise<void> {
  const db = gameSaveDatabase()
  await db.transaction("rw", db.saves, async () => {
    const current = await db.saves.get(id)
    if (!current) throw new Error("This save does not exist.")
    await db.saves.update(id, { name: cleanName(name), updatedAt: Date.now() })
  })
}
export async function gameDeleteSave(id: string): Promise<void> {
  const release = await gameAcquireSaveLock(id)
  try {
    const db = gameSaveDatabase()
    await db.transaction("rw", db.saves, db.snapshots, async () => {
      await db.snapshots.where("saveId").equals(id).delete()
      await db.saves.delete(id)
    })
  } finally {
    release()
  }
}
export async function gameExportSave(id: string): Promise<Blob> {
  const { summary, snapshot } = await gameLoadSave(id)
  const backup: GameSaveBackup = {
    version: GAME_SAVE_VERSION,
    name: summary.name,
    levelId: summary.levelId,
    snapshot,
  }
  return new Blob([JSON.stringify(backup)], { type: "application/json" })
}
export async function gameImportSave(
  file: File,
  acceptedLevelIds: readonly string[]
): Promise<GameSaveSummary> {
  if (file.size > 96 * 1024 * 1024) throw new Error("This backup is too large.")
  const value = JSON.parse(await file.text()) as Partial<GameSaveBackup> | null
  if (
    !value ||
    value.version !== GAME_SAVE_VERSION ||
    typeof value.name !== "string" ||
    typeof value.levelId !== "string" ||
    !acceptedLevelIds.includes(value.levelId)
  )
    throw new Error("Unsupported Cube backup.")
  const data =
    value.snapshot === null
      ? null
      : gameValidateSnapshot(value.snapshot, value.levelId)
  const db = gameSaveDatabase(),
    id = crypto.randomUUID(),
    now = Date.now(),
    snapshotId = data ? crypto.randomUUID() : null
  const summary: GameSaveSummary = {
    id,
    name: cleanName(value.name),
    levelId: value.levelId,
    createdAt: now,
    updatedAt: now,
    revision: data ? 1 : 0,
    activeSnapshotId: snapshotId,
    previousSnapshotId: null,
  }
  await db.transaction("rw", db.saves, db.snapshots, async () => {
    if (data && snapshotId)
      await db.snapshots.add({ saveId: id, snapshotId, createdAt: now, data })
    await db.saves.add(summary)
  })
  return summary
}
export async function gameSaveSetting(key: string, value: unknown) {
  await gameSaveDatabase().settings.put({ key, value })
}
export async function gameReadSetting(key: string): Promise<unknown> {
  return (await gameSaveDatabase().settings.get(key))?.value
}
/** Acquire a per-save exclusive Web Lock when supported; revision checks remain active on every write. */
export function gameAcquireSaveLock(id: string): Promise<() => void> {
  if (!navigator.locks) return Promise.resolve(() => {})
  return new Promise((resolve, reject) => {
    void navigator.locks
      .request(
        `cube-save:${id}`,
        { mode: "exclusive", ifAvailable: true },
        async (lock) => {
          if (!lock) {
            reject(new Error("This adventure is already open in another tab."))
            return
          }
          await new Promise<void>((release) => resolve(release))
        }
      )
      .catch(reject)
  })
}
