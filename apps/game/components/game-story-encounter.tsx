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
import { useWorldTrail, useWorldZones } from "@modules/world"
import { useEffect, useRef, useState } from "react"

export function GameStoryEncounter() {
  const entries = useGameplayEncounters((s) => s.entries)
  const tile = usePlayerStore((s) => s.tilePosition)
  const phase = usePlayerStore((s) => s.motion.phase)
  const level = useGameplayPlayerAttributes((s) => s.level)
  const rewards = useGameplayPlayerAttributes((s) => s.grantedRewardIds)
  const [open, setOpen] = useState<string | null>(null)
  const [line, setLine] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const nearby = entries.find((entry) => gameplayEncounterInRange(entry, tile))
  const entry = entries.find((item) => item.id === open)
  const dialogue = entry && gameplayEncounterDialogue(entry, level, rewards)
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
          aria-labelledby="divine-dialogue-title"
          onCancel={close}
          className="cube-overlay fixed m-auto w-[min(34rem,calc(100%-2rem))] rounded-lg border border-[#d4c397]/30 p-6 text-white backdrop:bg-black/50"
        >
          <p className="mb-2 text-xs tracking-widest text-[#d4c397]">
            DIVINE CONNECTION · LV {level}
          </p>
          <h2 id="divine-dialogue-title" className="mb-4 text-xl font-semibold">
            {entry.name}
          </h2>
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
  const level = useGameplayPlayerAttributes((s) => s.level)
  const distance = useWorldTrail((s) => s.distanceMeters)
  const explored = useWorldZones((s) => s.discoveredIds.length)
  const rewards = useGameplayPlayerAttributes((s) => s.grantedRewardIds)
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
      aria-live="polite"
      className="cube-overlay absolute top-1/2 left-1/2 z-30 w-[min(26rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 border-[#d4c397]/30 p-6 text-center shadow-2xl"
    >
      <p className="text-xs tracking-widest text-[#d4c397]">
        CHAPTER {chapter.number} COMPLETE
      </p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight">
        {chapter.title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-white/70">
        {chapter.ending}
      </p>
      {chapter.journey && (
        <dl className="mt-5 grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 py-3 text-xs text-white/60">
          <div className="flex flex-col px-1">
            <dt>Soul fragments</dt>
            <dd className="order-first text-lg font-semibold text-[#d4c397] tabular-nums">
              {
                chapter.journey.fragmentRewardIds.filter((id) => rewards[id])
                  .length
              }
              /{chapter.journey.fragmentRewardIds.length}
            </dd>
          </div>
          <div className="flex flex-col px-1">
            <dt>Areas found</dt>
            <dd className="order-first text-lg font-semibold text-white tabular-nums">
              {explored}
            </dd>
          </div>
          <div className="flex flex-col px-1">
            <dt>Traveled</dt>
            <dd className="order-first text-lg font-semibold text-white tabular-nums">
              {Math.round(distance)} m
            </dd>
          </div>
        </dl>
      )}
      {chapter.journey && (
        <p className="mt-3 text-xs text-white/55">
          Level {level} · Your progress carries into the next region.
        </p>
      )}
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

/** The current chapter milestone is derived from persisted rewards, not local UI state. */
export function GameChapterObjective({
  level,
  ready,
}: Readonly<{ level: GameLevelProfile; ready: boolean }>) {
  const objectives = useGameplayRuntime((s) => s.objectives)
  const currentLevel = useGameplayPlayerAttributes((s) => s.level)
  const flags = useGameplayPlayerAttributes((s) => s.grantedRewardIds)
  const next = objectives.find((entry) => !entry.completed)?.definition
  if (!ready || !level.objectives || !next) return null
  const journey = level.chapter?.journey
  if (journey)
    return (
      <JourneyObjective
        journey={journey}
        chapterNumber={level.chapter?.number ?? 1}
        currentLevel={currentLevel}
        flags={flags}
      />
    )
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
      className="cube-overlay pointer-events-none p-3 text-xs text-white/85"
    >
      {goal}
    </aside>
  )
}

function JourneyObjective({
  journey,
  chapterNumber,
  currentLevel,
  flags,
}: Readonly<{
  journey: NonNullable<NonNullable<GameLevelProfile["chapter"]>["journey"]>
  chapterNumber: number
  currentLevel: number
  flags: Readonly<Record<string, true>>
}>) {
  const fragments = journey.fragmentRewardIds.filter((id) => flags[id]).length
  const total = journey.fragmentRewardIds.length
  const stage = flags[journey.revelationFlag]
    ? 3
    : !flags[journey.introductionFlag]
      ? 0
      : fragments < total || currentLevel < journey.minimumLevel
        ? 1
        : 2
  const step = [
    journey.introduction,
    journey.exploration,
    journey.revelation,
    journey.exit,
  ][stage]
  if (!step) return null
  return (
    <aside
      aria-label="Current objective"
      className="cube-overlay pointer-events-none p-3"
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-2 text-[10px] tracking-wider text-[#d4c397] uppercase">
        <span>Chapter {chapterNumber}</span>
        <span className="tabular-nums">{stage + 1}/4</span>
      </div>
      <div aria-hidden="true" className="mt-2 grid grid-cols-4 gap-1">
        {[0, 1, 2, 3].map((index) => (
          <span
            key={index}
            className={`h-1 rounded-sm ${index < stage ? "bg-[#a4b893]" : index === stage ? "bg-[#d4c397]" : "bg-white/10"}`}
          />
        ))}
      </div>
      <h2 className="mt-2 text-xs leading-snug font-semibold text-white">
        {step.title}
      </h2>
      <p className="mt-1 text-[11px] leading-snug text-white/65">{step.hint}</p>
      {stage === 1 && (
        <div className="mt-3 border-t border-white/10 pt-2">
          <div className="flex items-center justify-between gap-2 text-[10px] text-[#b3a4e8]">
            <span>Soul fragments</span>
            <span className="tabular-nums">
              {fragments}/{total}
            </span>
          </div>
          <div className="mt-1 flex gap-1.5" aria-hidden="true">
            {journey.fragmentRewardIds.map((id) => (
              <span
                key={id}
                className={`size-3 rotate-45 rounded-[2px] border ${flags[id] ? "border-[#d4c397] bg-[#b3a4e8]" : "border-white/20 bg-white/5"}`}
              />
            ))}
          </div>
          <p className="mt-2 text-[10px] text-white/55">
            Level {currentLevel}/{journey.minimumLevel}
          </p>
        </div>
      )}
    </aside>
  )
}
