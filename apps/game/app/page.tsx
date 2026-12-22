import { ArrowRightIcon, BoxIcon } from "lucide-react"
import Link from "next/link"
import { CubeWorldArt } from "@/components/cube-world-art"
import { GAME_ROUTES } from "@/lib/game-routes"

export default function LandingPage() {
  return (
    <main className="cube-cinematic relative flex min-h-svh flex-1 flex-col overflow-hidden">
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 sm:px-10">
        <div className="flex items-center gap-2 text-sm font-semibold tracking-wide">
          <BoxIcon className="size-5" aria-hidden="true" /> Cube
        </div>
        <span className="text-xs text-[var(--cube-muted)]">
          An isometric adventure
        </span>
      </header>
      <div className="relative mx-auto grid w-full max-w-7xl flex-1 items-center gap-4 px-6 pb-10 sm:px-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-0">
        <section className="relative z-10 flex max-w-lg flex-col items-start gap-6 pt-8 lg:pb-16">
          <p className="font-mono text-xs tracking-[0.2em] text-[var(--cube-muted)] uppercase">
            Explore · Create · Discover
          </p>
          <h1 className="text-[clamp(4.5rem,12vw,9.5rem)] leading-[.85] font-semibold tracking-[-0.045em]">
            Cube.
          </h1>
          <p className="max-w-sm text-xl leading-relaxed text-[var(--cube-muted)]">
            A world without paths. Find your own way.
          </p>
          <Link
            href={GAME_ROUTES.home}
            className="focus-visible:ring-ring cube-action inline-flex min-h-13 items-center gap-8 px-6 text-sm font-semibold transition-colors focus-visible:ring-2"
          >
            Launch game <ArrowRightIcon className="size-4" aria-hidden="true" />
          </Link>
        </section>
        <div className="relative flex min-h-0 w-full items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-5 rounded-full bg-[var(--cube-glow)]/20 blur-3xl"
          />
          <CubeWorldArt className="relative w-full max-w-[720px] lg:scale-110" />
        </div>
      </div>
      <footer className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 border-t border-white/10 px-6 py-4 text-xs text-[var(--cube-muted)] sm:px-10">
        <span>Single player · Browser game</span>
        <span>Development preview</span>
      </footer>
    </main>
  )
}
