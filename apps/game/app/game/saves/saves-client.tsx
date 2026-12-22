"use client"
import { GAME_LEVEL_REGISTRY } from "@assets/registry"
import {
  type GameSaveSummary,
  gameDeleteSave,
  gameExportSave,
  gameImportSave,
  gameListSaves,
  gameRenameSave,
} from "@modules/save"
import { DownloadIcon, PlayIcon, UploadIcon } from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"
import { GameMenuPage } from "@/components/game-menu-page"
import { GAME_ROUTES } from "@/lib/game-routes"

export function SavesClient() {
  const [saves, setSaves] = useState<GameSaveSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [editing, setEditing] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [deleting, setDeleting] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const refresh = useCallback(async () => {
    setSaves(await gameListSaves())
  }, [])
  useEffect(() => {
    void refresh()
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false))
  }, [refresh])
  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError("")
    try {
      await action()
      await refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }
  async function exportBackup(id: string, name: string) {
    const blob = await gameExportSave(id)
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `cube-${name.replace(/[^a-zA-Z0-9_-]/g, "-")}.json`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <GameMenuPage
      title="Load game"
      description="Your adventures are stored locally. Open a save, rename it, or export a backup."
    >
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={GAME_ROUTES.new}
          className="cube-action inline-flex min-h-11 items-center px-4 text-sm font-semibold"
        >
          New adventure
        </Link>
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
          className="cube-menu-item flex min-h-11 items-center gap-2 border border-white/15 px-4 text-sm"
        >
          <UploadIcon className="size-4" /> Import backup
        </button>
        <input
          ref={input}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file)
              void run(async () => {
                await gameImportSave(file, Object.keys(GAME_LEVEL_REGISTRY))
              })
            e.target.value = ""
          }}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-[#e5a69c]">
          {error}
        </p>
      )}
      {loading ? (
        <p role="status" className="text-[var(--cube-muted)]">
          Loading saves…
        </p>
      ) : saves.length === 0 ? (
        <p className="text-[var(--cube-muted)]">No adventures yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {saves.map((save) => (
            <li
              key={save.id}
              className="cube-overlay flex flex-col gap-4 p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  {editing === save.id ? (
                    <form
                      className="flex flex-wrap gap-2"
                      onSubmit={(e) => {
                        e.preventDefault()
                        void run(async () => {
                          await gameRenameSave(save.id, name)
                          setEditing(null)
                        })
                      }}
                    >
                      <input
                        aria-label="Save name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={48}
                        required
                        className="cube-overlay min-h-10 min-w-0 flex-1 px-3 text-sm"
                      />
                      <button
                        type="submit"
                        disabled={busy}
                        className="cube-action px-3 text-sm"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        className="cube-menu-item px-3"
                        onClick={() => setEditing(null)}
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <h2 className="text-lg font-semibold break-words">
                      {save.name}
                    </h2>
                  )}
                  <p className="mt-1 text-xs text-[var(--cube-muted)]">
                    {GAME_LEVEL_REGISTRY[
                      save.levelId as keyof typeof GAME_LEVEL_REGISTRY
                    ]?.label ?? save.levelId}{" "}
                    ·{" "}
                    {save.activeSnapshotId
                      ? "Checkpoint saved"
                      : "New adventure"}
                  </p>
                  <p className="mt-1 text-xs text-[var(--cube-muted)]">
                    Updated {new Date(save.updatedAt).toLocaleString()}
                  </p>
                </div>
                <Link
                  href={GAME_ROUTES.play(save.id)}
                  className="cube-action inline-flex min-h-11 items-center gap-2 px-4 text-sm font-medium"
                >
                  <PlayIcon className="size-4" /> Continue
                </Link>
              </div>
              {deleting === save.id ? (
                <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-3">
                  <p role="alert" className="text-sm">
                    Permanently remove this local save?
                  </p>
                  <button
                    type="button"
                    className="min-h-10 px-2 text-sm text-[#e5a69c]"
                    disabled={busy}
                    onClick={() =>
                      void run(async () => {
                        await gameDeleteSave(save.id)
                        setDeleting(null)
                      })
                    }
                  >
                    Delete save
                  </button>
                  <button
                    type="button"
                    className="cube-menu-item min-h-10 px-3 text-sm"
                    onClick={() => setDeleting(null)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3 text-xs">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setEditing(save.id)
                      setName(save.name)
                    }}
                    className="cube-menu-item min-h-9 px-2"
                  >
                    Rename
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void run(() => exportBackup(save.id, save.name))
                    }
                    className="cube-menu-item flex min-h-9 items-center gap-2 px-2"
                  >
                    <DownloadIcon className="size-3.5" /> Export
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setDeleting(save.id)}
                    className="cube-menu-item min-h-9 px-2 text-[#e5a69c]"
                  >
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </GameMenuPage>
  )
}
