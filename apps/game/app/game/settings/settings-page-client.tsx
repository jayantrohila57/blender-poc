"use client"

import { ArrowLeftIcon, BoxIcon } from "lucide-react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { GAME_ROUTES } from "@/lib/game-routes"

const ShellSettingsPage = dynamic(
  () =>
    import("@modules/shell").then((module) => ({
      default: module.ShellSettingsPage,
    })),
  {
    ssr: false,
    loading: () => (
      <output className="text-muted-foreground py-10 text-sm">
        Loading settings…
      </output>
    ),
  }
)

export function SettingsPageClient() {
  return (
    <main className="bg-background text-foreground flex min-h-0 flex-1 flex-col">
      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col px-4 sm:px-8">
        <header className="flex shrink-0 items-center justify-between py-3 sm:py-4">
          <Link
            href={GAME_ROUTES.home}
            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex min-h-10 items-center gap-2 rounded px-1 text-sm focus-visible:ring-2"
          >
            <ArrowLeftIcon className="size-4" /> Game menu
          </Link>
          <span className="text-muted-foreground flex items-center gap-2 text-sm font-medium">
            <BoxIcon className="size-4" /> Cube
          </span>
        </header>
        <div className="border-border mb-3 shrink-0 border-b pb-4 sm:mb-5 sm:pb-5">
          <p className="text-muted-foreground font-mono text-[10px] tracking-[.19em] uppercase">
            Your adventure
          </p>
          <h1 className="mt-1 text-4xl font-semibold tracking-tight sm:text-[2.75rem]">
            Settings
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Make Cube feel right for you.
          </p>
        </div>
        <div className="flex min-h-0 flex-1 flex-col pb-4 sm:pb-8">
          <ShellSettingsPage />
        </div>
      </div>
    </main>
  )
}
