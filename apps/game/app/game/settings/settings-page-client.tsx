"use client"

import { ArrowLeftIcon } from "lucide-react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { GAME_ROUTES } from "@/lib/game-routes"

const ShellSettingsPage = dynamic(
  () =>
    import("@modules/shell").then((module) => ({
      default: module.ShellSettingsPage,
    })),
  { ssr: false }
)

export function SettingsPageClient() {
  return (
    <main className="bg-background text-foreground flex min-h-0 flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <Link
          href={GAME_ROUTES.home}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm"
        >
          <ArrowLeftIcon className="size-4" /> Back to game menu
        </Link>
        <span className="text-sm font-semibold">Cube</span>
      </header>
      <section className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col overflow-hidden border-t sm:mb-6 sm:rounded-lg sm:border">
        <ShellSettingsPage />
      </section>
    </main>
  )
}
