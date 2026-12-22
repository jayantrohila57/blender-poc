import { Dexie, type Table } from "@workspace/indexed-db"
import type { GameSaveRecord, GameSaveSummary } from "./game-save.types"

type SettingRecord = { key: string; value: unknown }

class CubeDatabase extends Dexie {
  saves!: Table<GameSaveSummary, string>
  snapshots!: Table<GameSaveRecord, [string, string]>
  settings!: Table<SettingRecord, string>
  constructor() {
    super("Cube")
    this.version(1).stores({
      saves: "id, updatedAt",
      snapshots: "[saveId+snapshotId], saveId",
      settings: "key",
    })
  }
}

let database: CubeDatabase | undefined
/** Do not initialize IndexedDB during Next server rendering. */
export function gameSaveDatabase(): CubeDatabase {
  if (typeof indexedDB === "undefined")
    throw new Error("Local saves are unavailable in this browser.")
  database ??= new CubeDatabase()
  return database
}
