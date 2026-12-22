"use client"
import { gameLevelById } from "@assets/registry"
import {
  gameAcquireSaveLock,
  gameLoadSave,
  type LoadedGameSave,
} from "@modules/save"
import Link from "next/link"
import { useEffect, useState } from "react"
import { GameMenuPage } from "@/components/game-menu-page"
import { GAME_ROUTES } from "@/lib/game-routes"
import { GameLevelClient } from "../../levels/[levelId]/game-level-client"

async function openAdventure(saveId: string) {
  const release = await gameAcquireSaveLock(saveId)
  try {
    const save = await gameLoadSave(saveId)
    if (!gameLevelById(save.summary.levelId))
      throw new Error("This adventure's region is not registered.")
    return { save, release }
  } catch (e) {
    release()
    throw e
  }
}

export function SavedAdventureClient({ saveId }: Readonly<{ saveId: string }>) {
  const [loaded, setLoaded] = useState<LoadedGameSave | null>(null)
  const [error, setError] = useState("")
  useEffect(() => {
    let cancelled = false,
      release: (() => void) | undefined
    const timer = window.setTimeout(() => {
      void openAdventure(saveId)
        .then((result) => {
          if (cancelled) {
            result.release()
            return
          }
          release = result.release
          setLoaded(result.save)
        })
        .catch((e) => {
          if (!cancelled) setError(e instanceof Error ? e.message : String(e))
        })
    }, 0)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      release?.()
    }
  }, [saveId])
  if (error)
    return (
      <GameMenuPage title="Adventure unavailable" description={error}>
        <Link
          href={GAME_ROUTES.saves}
          className="cube-action inline-flex max-w-fit px-5 py-3 text-sm"
        >
          Return to saves
        </Link>
      </GameMenuPage>
    )
  if (!loaded)
    return (
      <main
        className="cube-stage grid min-h-0 flex-1 place-items-center text-sm"
        role="status"
      >
        Loading adventure…
      </main>
    )
  return (
    <GameLevelClient
      key={`${loaded.summary.id}:${loaded.summary.levelId}`}
      levelId={loaded.summary.levelId}
      adventure={loaded}
      onRegionAdvanced={setLoaded}
    />
  )
}
