"use client"

import { ShellSecondarySidebar } from "@features/sidebar"
import { ShellSceneInset } from "@modules/shell"
import dynamic from "next/dynamic"
import { APP_SHELL_CHROME } from "@/lib/app-shell-identity"
import { ShellSecondaryInspectors } from "../components/shell-secondary-inspectors"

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
        {...APP_SHELL_CHROME}
        rightSidebar={
          <ShellSecondarySidebar>
            <ShellSecondaryInspectors />
          </ShellSecondarySidebar>
        }
      >
        <ShellSceneInsetLazy />
      </ShellAppLayout>
    </div>
  )
}
