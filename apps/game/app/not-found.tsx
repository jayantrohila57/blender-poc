import { ArrowLeftIcon, BoxIcon } from "lucide-react"
import Link from "next/link"
import { GAME_ROUTES } from "@/lib/game-routes"

export default function NotFound() {
  return (
    <main className="cube-cinematic flex min-h-svh flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
      <BoxIcon
        className="size-14 text-[var(--cube-muted)]"
        aria-hidden="true"
      />
      <div className="space-y-3">
        <p className="font-mono text-xs tracking-[.2em] text-[var(--cube-muted)] uppercase">
          404 · Unknown path
        </p>
        <h1 className="text-4xl font-semibold tracking-tight">
          This path ends here.
        </h1>
        <p className="text-sm text-[var(--cube-muted)]">
          Return to the game menu and choose your next adventure.
        </p>
      </div>
      <Link
        href={GAME_ROUTES.home}
        className="cube-action inline-flex min-h-12 items-center gap-3 px-6 text-sm font-medium"
      >
        <ArrowLeftIcon className="size-4" /> Game menu
      </Link>
    </main>
  )
}
