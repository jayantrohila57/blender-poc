import { ArrowLeftIcon, BoxIcon } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"
import { GAME_ROUTES } from "@/lib/game-routes"

export function GameMenuPage({
  title,
  description,
  children,
}: Readonly<{ title: string; description: string; children: ReactNode }>) {
  return (
    <main className="cube-cinematic flex min-h-0 flex-1 flex-col overflow-y-auto">
      <header className="mx-auto flex w-full max-w-4xl shrink-0 items-center justify-between px-6 py-5 sm:px-8">
        <Link
          href={GAME_ROUTES.home}
          className="cube-menu-item flex min-h-10 items-center gap-2 px-2 text-sm"
        >
          <ArrowLeftIcon className="size-4" /> Game menu
        </Link>
        <BoxIcon className="size-5" aria-label="Cube" />
      </header>
      <section className="mx-auto flex w-full max-w-4xl flex-col gap-7 px-6 pt-6 pb-10 sm:px-8 sm:pt-12">
        <div className="space-y-3 border-b border-white/10 pb-6">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-[var(--cube-muted)]">
            {description}
          </p>
        </div>
        {children}
      </section>
    </main>
  )
}
