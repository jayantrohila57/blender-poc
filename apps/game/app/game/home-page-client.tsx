"use client"

import { GAME_LEVEL_REGISTRY } from "@assets/registry"
import { ShellSecondarySidebar } from "@features/sidebar"
import { ShellSceneInset } from "@modules/shell"
import dynamic from "next/dynamic"
import Link from "next/link"
import { ShellSecondaryInspectors } from "@/components/shell-secondary-inspectors"
import { GAME_ROUTES } from "@/lib/game-routes"

const ShellAppLayout = dynamic(
  () =>
    import("@features/app-shell").then((module) => ({
      default: module.ShellAppLayout,
    })),
  {
    ssr: false,
    loading: () => (
      <output
        className="bg-background block min-h-svh w-full"
        aria-busy="true"
        aria-label="Loading application shell"
      />
    ),
  }
)

const ShellSceneInsetLazy = dynamic(
  () => Promise.resolve({ default: ShellSceneInset }),
  { ssr: false }
)

/** Default home route: playable game canvas in the app shell. */
export function HomePageClient() {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <ShellAppLayout
        settingsHref={GAME_ROUTES.settings}
        rightSidebar={
          <ShellSecondarySidebar>
            <ShellSecondaryInspectors />
          </ShellSecondarySidebar>
        }
      >
        <div className="flex h-full min-h-0 flex-1 flex-col">
          <nav
            aria-label="Registered levels"
            className="flex shrink-0 flex-wrap items-center gap-3 border-b px-3 py-2 text-xs"
          >
            <span className="text-muted-foreground">Registered levels:</span>
            {Object.values(GAME_LEVEL_REGISTRY).map((level) => (
              <Link
                key={level.id}
                className="underline underline-offset-4"
                href={GAME_ROUTES.level(level.id)}
              >
                {level.label}
              </Link>
            ))}
          </nav>
          <ShellSceneInsetLazy />
        </div>
      </ShellAppLayout>
    </div>
  )
}
