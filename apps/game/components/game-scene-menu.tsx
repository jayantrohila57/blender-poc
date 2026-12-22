"use client"

import { ChevronDownIcon, MenuIcon } from "lucide-react"
import Link from "next/link"
import { GAME_ROUTES } from "@/lib/game-routes"

export function GameSceneMenu({
  onReset,
  resetLabel = "Reset level",
  onToggleDiagnostics,
  diagnosticsOpen,
}: Readonly<{
  onReset: () => void
  resetLabel?: string
  onToggleDiagnostics?: () => void
  diagnosticsOpen?: boolean
}>) {
  return (
    <div className="absolute top-4 right-4 z-30 sm:top-6 sm:right-6">
      <details className="group relative">
        <summary className="cube-overlay cube-menu-item flex min-h-11 cursor-pointer list-none items-center gap-2 px-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
          <MenuIcon className="size-4" aria-hidden="true" />
          <span>Menu</span>
          <ChevronDownIcon
            className="size-3 transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <nav
          className="cube-overlay absolute top-full right-0 mt-2 flex w-48 flex-col gap-1 p-2 text-sm"
          aria-label="Game menu"
        >
          <Link href={GAME_ROUTES.home} className="cube-menu-item px-3 py-2">
            Return to title
          </Link>
          <Link
            href={GAME_ROUTES.settings}
            className="cube-menu-item px-3 py-2"
          >
            Settings
          </Link>
          <button
            type="button"
            className="cube-menu-item px-3 py-2 text-left"
            onClick={onReset}
          >
            {resetLabel}
          </button>
          {process.env.NODE_ENV === "development" && onToggleDiagnostics && (
            <button
              type="button"
              aria-pressed={diagnosticsOpen}
              className="cube-menu-item border-t border-white/10 px-3 py-2 text-left"
              onClick={onToggleDiagnostics}
            >
              {diagnosticsOpen ? "Hide diagnostics" : "Diagnostics"}
            </button>
          )}
        </nav>
      </details>
    </div>
  )
}
