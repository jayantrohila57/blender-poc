"use client"

import {
  type GameplayObjectiveDefinition,
  gameplayPeekEvents,
  gameplaySubscribeEvents,
} from "@modules/gameplay"
import {
  gameCreateSaveController,
  gameLoadSave,
  type LoadedGameSave,
} from "@modules/save"
import type { WorldFlatGroundProfile } from "@modules/world"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

export function useAdventureSave(
  adventure: LoadedGameSave | undefined,
  ready: boolean
) {
  const controller = useMemo(
    () => (adventure ? gameCreateSaveController(adventure) : null),
    [adventure]
  )
  const [saveNotice, setSaveNotice] = useState(
    adventure?.recovered ? "Recovered previous checkpoint" : ""
  )
  const [saveBusy, setSaveBusy] = useState(false)
  const failed = useRef(false)
  const save = useCallback(
    (force = false): Promise<boolean> => {
      if (!controller || !ready) return Promise.resolve(!controller)
      if (force) {
        setSaveBusy(true)
        failed.current = false
      }
      return controller
        .save(force)
        .then((outcome) => {
          if (outcome === "not-ready" && force)
            setSaveNotice("Stop moving on a safe tile to save.")
          if (outcome === "saved" && force) setSaveNotice("Saved locally")
          return outcome !== "not-ready"
        })
        .catch((e) => {
          failed.current = true
          setSaveNotice(e instanceof Error ? e.message : String(e))
          return false
        })
        .finally(() => {
          if (force) setSaveBusy(false)
        })
    },
    [controller, ready]
  )
  useEffect(() => {
    if (saveNotice !== "Saved locally") return
    const timer = window.setTimeout(() => setSaveNotice(""), 2200)
    return () => window.clearTimeout(timer)
  }, [saveNotice])
  useEffect(() => {
    if (!controller || !ready) return
    const attempt = () => {
      if (!failed.current) void save()
    }
    const first = window.setTimeout(attempt, 500)
    const timer = window.setInterval(attempt, 3500)
    let milestoneTimer: number | undefined
    let lastEventId = 0
    const unsubscribe = gameplaySubscribeEvents(() => {
      const latest = gameplayPeekEvents().at(-1)
      if (!latest || latest.id === lastEventId) return
      lastEventId = latest.id
      if (
        latest.kind === "checkpoint.activate" ||
        latest.kind === "objective.completed" ||
        latest.kind === "ability.unlocked" ||
        latest.kind === "pickup.collected" ||
        latest.kind === "story.revealed"
      ) {
        window.clearTimeout(milestoneTimer)
        milestoneTimer = window.setTimeout(attempt, 450)
      }
    })
    return () => {
      window.clearTimeout(first)
      window.clearInterval(timer)
      window.clearTimeout(milestoneTimer)
      unsubscribe()
    }
  }, [controller, ready, save])
  const reload = useCallback(async () => {
    if (!adventure || !controller) return null
    await controller.waitForPending()
    const current = await gameLoadSave(adventure.summary.id)
    return current.snapshot
  }, [adventure, controller])
  async function advance(
    levelId: string,
    ground: WorldFlatGroundProfile,
    objectives?: readonly GameplayObjectiveDefinition[]
  ) {
    if (!controller || !ready) throw new Error("Adventure is not ready.")
    return await controller.advance(levelId, ground, objectives)
  }
  return { save, saveBusy, saveNotice, reload, advance }
}
