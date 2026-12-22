import { ArrowRightIcon, BoxIcon } from "lucide-react"
import Link from "next/link"
import { GAME_ROUTES } from "@/lib/game-routes"

export default function LandingPage() {
  return (
    <main className="bg-background text-foreground relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden px-6 py-12 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,var(--color-muted)_0%,transparent_58%)] opacity-65"
      />
      <div className="relative flex w-full max-w-lg flex-col items-center gap-7">
        <BoxIcon className="size-20 stroke-[0.9]" aria-hidden="true" />
        <div className="space-y-3">
          <p className="text-muted-foreground font-mono text-xs tracking-[0.24em] uppercase">
            A minimalist adventure
          </p>
          <h1 className="text-6xl font-semibold tracking-[-0.08em] sm:text-8xl">
            Cube
          </h1>
          <p className="text-muted-foreground text-lg">
            A world without paths. Find your own way.
          </p>
        </div>
        <Link
          href={GAME_ROUTES.home}
          className="bg-primary text-primary-foreground focus-visible:ring-ring hover:bg-primary/90 inline-flex min-h-12 items-center justify-center gap-3 rounded-md px-7 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          Launch game <ArrowRightIcon className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </main>
  )
}
