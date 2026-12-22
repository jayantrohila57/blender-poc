"use client"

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

export function GameChapterEnding({ enabled }: Readonly<{ enabled: boolean }>) {
  const complete = useGameplayRuntime((s) => s.allObjectivesComplete)
  if (!enabled || !complete) return null
  return (
    <section
      role="status"
      className="cube-overlay pointer-events-none absolute top-24 left-1/2 z-30 w-[min(26rem,calc(100%-2rem))] -translate-x-1/2 p-4 text-center"
    >
      <p className="text-xs tracking-widest text-[#d4c397]">
        CHAPTER I COMPLETE
      </p>
      <h2 className="mt-2 text-lg font-semibold">The Threshold</h2>
      <p className="mt-1 text-xs text-white/65">
        Your journey has only just begun. The world beyond the cave remains
        unknown.
      </p>
    </section>
  )
}
