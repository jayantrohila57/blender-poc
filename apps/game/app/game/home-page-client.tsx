"use client"

import { GAME_LEVEL_REGISTRY } from "@assets/registry"
import {
  type GameSaveSummary,
  gameListSaves,
  gameLoadSave,
} from "@modules/save"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BoxIcon,
  Settings2Icon,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { CubeWorldArt } from "@/components/cube-world-art"
import { GAME_ROUTES } from "@/lib/game-routes"

async function readTitleSaves() {
  const saves = await gameListSaves()
  for (const save of saves) {
    try {
      await gameLoadSave(save.id)
      return { count: saves.length, recent: save }
    } catch {
      /* Try another slot. */
    }
  }
  return { count: saves.length, recent: null }
}

export function HomePageClient() {
  const [recent, setRecent] = useState<GameSaveSummary | null>(null)
  const [count, setCount] = useState(0)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let cancelled = false
    void readTitleSaves()
      .then((result) => {
        if (cancelled) return
        setCount(result.count)
        setRecent(result.recent)
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])
  return (
    <main className="cube-cinematic relative flex min-h-svh flex-1 flex-col overflow-hidden">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 sm:px-10">
        <Link
          href={GAME_ROUTES.landing}
          className="inline-flex items-center gap-2 text-sm text-[var(--cube-muted)] hover:text-white"
        >
          <ArrowLeftIcon className="size-4" /> Back
        </Link>
        <BoxIcon
          className="size-5 text-[var(--cube-muted)]"
          aria-hidden="true"
        />
      </div>
      <div className="relative mx-auto grid w-full max-w-7xl flex-1 items-center gap-2 px-6 pb-6 sm:px-10 lg:grid-cols-[0.8fr_1.2fr]">
        <section className="relative z-10 flex max-w-sm flex-col gap-8 py-10">
          <div className="space-y-3">
            <p className="font-mono text-xs tracking-[.2em] text-[var(--cube-muted)] uppercase">
              The adventure begins
            </p>
            <h1 className="text-7xl leading-none font-semibold tracking-[-.045em] sm:text-8xl">
              Cube.
            </h1>
          </div>
          <nav className="flex flex-col gap-2" aria-label="Game menu">
            {recent && (
              <Link
                href={GAME_ROUTES.play(recent.id)}
                className="cube-action flex min-h-14 items-center justify-between gap-4 px-5 font-semibold"
              >
                Continue <ArrowRightIcon className="size-4" />
              </Link>
            )}
            <Link
              href={GAME_ROUTES.new}
              className={`${recent ? "cube-menu-item" : "cube-action"} flex min-h-14 items-center justify-between gap-4 px-5 font-semibold`}
            >
              New game <ArrowRightIcon className="size-4" />
            </Link>
            {count > 0 && (
              <Link
                href={GAME_ROUTES.saves}
                className="cube-menu-item flex min-h-12 items-center justify-between gap-4 px-5"
              >
                Load game <ArrowRightIcon className="size-4" />
              </Link>
            )}
            {loading && (
              <p
                className="px-5 text-xs text-[var(--cube-muted)]"
                role="status"
              >
                Checking local saves…
              </p>
            )}
            {error && (
              <p className="px-5 text-xs text-[#e5a69c]" role="alert">
                {error}
              </p>
            )}
            <Link
              href={GAME_ROUTES.settings}
              className="cube-menu-item flex min-h-12 items-center justify-between gap-4 px-5"
            >
              Settings <Settings2Icon className="size-4" />
            </Link>
          </nav>
          {process.env.NODE_ENV === "development" && (
            <details className="border-t border-white/10 pt-4 text-sm text-[var(--cube-muted)]">
              <summary className="cursor-pointer">Developer levels</summary>
              <div className="mt-3 flex flex-col gap-2 pl-2">
                {Object.values(GAME_LEVEL_REGISTRY).map((level) => (
                  <Link
                    key={level.id}
                    href={GAME_ROUTES.level(level.id)}
                    className="hover:text-white"
                  >
                    {level.label}
                  </Link>
                ))}
              </div>
            </details>
          )}
        </section>
        <div className="relative flex w-full items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-8 rounded-full bg-[var(--cube-glow)]/20 blur-3xl"
          />
          <CubeWorldArt className="relative w-full max-w-[760px]" />
        </div>
      </div>
      <footer className="mx-auto w-full max-w-7xl px-6 py-4 text-xs text-[var(--cube-muted)] sm:px-10">
        Development preview · Saves stored on this device
      </footer>
    </main>
  )
}
