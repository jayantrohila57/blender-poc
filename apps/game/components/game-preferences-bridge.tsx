"use client"

import { gameReadSetting, gameSaveSetting } from "@modules/save"
import { useSceneViewStore } from "@modules/scene"
import { useGameUiPreferences } from "@modules/shell"
import { useEffect } from "react"

const KEY = "game-presentation-v1"
function currentPreferences() {
  const { showResourceHud, showControlHints } = useGameUiPreferences.getState()
  return {
    showResourceHud,
    showControlHints,
    viewZoom: useSceneViewStore.getState().viewZoom,
  }
}
function applyPreferences(raw: unknown) {
  if (!raw || typeof raw !== "object") return
  const value = raw as Partial<ReturnType<typeof currentPreferences>>
  if (typeof value.showResourceHud === "boolean")
    useGameUiPreferences.setState({ showResourceHud: value.showResourceHud })
  if (typeof value.showControlHints === "boolean")
    useGameUiPreferences.setState({ showControlHints: value.showControlHints })
  if (typeof value.viewZoom === "number" && Number.isFinite(value.viewZoom))
    useSceneViewStore.getState().setViewZoom(value.viewZoom)
}
/** Hydrate once, then write only actual presentation changes to IndexedDB. */
export function GamePreferencesBridge() {
  useEffect(() => {
    let cancelled = false,
      hydrating = true,
      dirty = false,
      timer: number | undefined
    const write = () => {
      void gameSaveSetting(KEY, currentPreferences()).catch(() => {})
    }
    const changed = () => {
      if (hydrating) {
        dirty = true
        return
      }
      window.clearTimeout(timer)
      timer = window.setTimeout(write, 180)
    }
    const stopUi = useGameUiPreferences.subscribe(changed)
    const stopView = useSceneViewStore.subscribe(changed)
    void gameReadSetting(KEY)
      .then((raw) => {
        if (cancelled) return
        const changedBeforeHydration = dirty
        if (!changedBeforeHydration) applyPreferences(raw)
        hydrating = false
        if (changedBeforeHydration || !raw) write()
      })
      .catch(() => {
        hydrating = false
      })
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      stopUi()
      stopView()
    }
  }, [])
  return null
}
