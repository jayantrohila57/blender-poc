"use client"

import { ShellPageClient } from "@features/app-shell"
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
    <ShellPageClient settingsHref={GAME_ROUTES.settings}>
      <div className="border-b px-4 py-2 text-sm">
        <Link href={GAME_ROUTES.home} className="underline underline-offset-4">
          Back to game
        </Link>
      </div>
      <ShellSettingsPage />
    </ShellPageClient>
  )
}
