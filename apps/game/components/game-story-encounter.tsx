"use client"

import type { GameLevelProfile } from "@assets/registry"
import {
  gameplayCompleteEncounter,
  gameplayEncounterDialogue,
  gameplayEncounterInRange,
  useGameplayEncounters,
  useGameplayPlayerAttributes,
  useGameplayRuntime,
} from "@modules/gameplay"
import { playerAcquireInputBlock, usePlayerStore } from "@modules/player"
import { useEffect, useRef, useState } from "react"

export function GameStoryEncounter() {
  const entries = useGameplayEncounters((s) => s.entries)
  const tile = usePlayerStore((s) => s.tilePosition)
  const phase = usePlayerStore((s) => s.motion.phase)
  const level = useGameplayPlayerAttributes((s) => s.level)
  const [open, setOpen] = useState<string | null>(null)
  const [line, setLine] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const nearby = entries.find((entry) => gameplayEncounterInRange(entry, tile))
  const entry = entries.find((item) => item.id === open)
  const dialogue = entry && gameplayEncounterDialogue(entry, level)
  const lines = dialogue?.lines ?? (entry ? [entry.lockedLine] : [])
  useEffect(() => {
    if (!entry) return
    const element = dialog.current
    element?.showModal()
    const release = playerAcquireInputBlock()
    return () => {
      element?.close()
      release()
    }
  }, [entry])
  function close() {
    setOpen(null)
    setLine(0)
  }
  return (
    <>
      {nearby && !open && phase === "idle" && (
        <button
          type="button"
          onClick={() => {
            setOpen(nearby.id)
            setLine(0)
          }}
          className="cube-overlay pointer-events-auto absolute bottom-40 left-1/2 z-30 -translate-x-1/2 px-5 py-3 text-sm font-semibold text-[#e8d6a7]"
        >
          Speak to {nearby.name}
        </button>
      )}
      {entry && (
        <dialog
          ref={dialog}
          onCancel={close}
          className="cube-overlay fixed m-auto w-[min(34rem,calc(100%-2rem))] rounded-lg border border-[#d4c397]/30 p-6 text-white backdrop:bg-black/50"
        >
          <p className="mb-2 text-xs tracking-widest text-[#d4c397]">
            DIVINE CONNECTION · LV {level}
          </p>
          <h2 className="mb-4 text-xl font-semibold">{entry.name}</h2>
          <p className="min-h-24 text-sm leading-relaxed text-white/85">
            {lines[line]}
          </p>
          <div className="mt-5 flex items-center justify-between gap-4">
            <span className="text-xs text-white/55">
              {line + 1} / {lines.length}
            </span>
            <button
              className="cube-action px-4 py-2"
              type="button"
              onClick={() => {
                if (line < lines.length - 1) setLine(line + 1)
                else {
                  if (dialogue)
                    gameplayCompleteEncounter(entry.id, dialogue.flag)
                  close()
                }
              }}
            >
              {line < lines.length - 1 ? "Continue" : "Return to exploration"}
            </button>
          </div>
        </dialog>
      )}
    </>
  )
}

export function GameChapterEnding({
  chapter,
  onContinue,
  preview,
}: Readonly<{
  chapter: GameLevelProfile["chapter"]
  onContinue: (levelId: string) => Promise<void>
  preview: boolean
}>) {
  const complete = useGameplayRuntime((s) => s.allObjectivesComplete)
  const phase = usePlayerStore((s) => s.motion.phase)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  if (!chapter || !complete) return null
  async function enter() {
    if (!chapter?.nextLevelId || busy) return
    const release = playerAcquireInputBlock()
    setBusy(true)
    setError("")
    try {
      await onContinue(chapter.nextLevelId)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setBusy(false)
    } finally {
      release()
    }
  }
  return (
    <section
      aria-label="Chapter complete"
      className="cube-overlay absolute top-24 left-1/2 z-30 w-[min(26rem,calc(100%-2rem))] -translate-x-1/2 p-4 text-center"
    >
      <p className="text-xs tracking-widest text-[#d4c397]">
        CHAPTER {chapter.number} COMPLETE
      </p>
      <h2 className="mt-2 text-lg font-semibold">{chapter.title}</h2>
      <p className="mt-1 text-xs text-white/65">{chapter.ending}</p>
      {chapter.nextLevelId && (
        <button
          disabled={busy || (phase !== "idle" && phase !== "blocked")}
          type="button"
          onClick={() => void enter()}
          className="cube-action mt-4 min-h-10 w-full px-4 py-2 text-sm disabled:opacity-50"
        >
          {busy
            ? "Entering…"
            : preview
              ? "Preview next region"
              : (chapter.nextLabel ?? "Continue")}
        </button>
      )}
      {error && (
        <p role="alert" className="mt-2 text-xs text-[#efa89b]">
          {error}
        </p>
      )}
    </section>
  )
}

/** A concise current objective, derived from the same registry that gates completion. */
export function GameChapterObjective({
  level,
  ready,
}: Readonly<{ level: GameLevelProfile; ready: boolean }>) {
  const objectives = useGameplayRuntime((s) => s.objectives)
  const currentLevel = useGameplayPlayerAttributes((s) => s.level)
  const flags = useGameplayPlayerAttributes((s) => s.grantedRewardIds)
  const next = objectives.find((entry) => !entry.completed)?.definition
  if (!ready || !level.objectives || !next) return null
  const flag = next.requiredFlag
  const encounter = level.encounters?.find((entry) =>
    entry.dialogues.some((dialogue) => dialogue.flag === flag)
  )
  const dialogue = encounter?.dialogues.find((entry) => entry.flag === flag)
  const goal =
    flag && !flags[flag] && dialogue
      ? currentLevel < dialogue.minimumLevel
        ? `Explore and collect soul fragments · Level ${currentLevel}/${dialogue.minimumLevel}`
        : `Find and speak to ${encounter?.name ?? "the guide"}`
      : next.tile
        ? `Reach the landmark · ${next.tile.tileX}, ${next.tile.tileZ}`
        : next.title
  return (
    <aside
      aria-label="Current objective"
      className="cube-overlay pointer-events-none absolute top-16 left-1/2 z-20 max-w-[calc(100%-2rem)] -translate-x-1/2 px-3 py-2 text-center text-xs text-white/85"
    >
      {goal}
    </aside>
  )
}
