"use client"

import { ShellPageClient } from "@modules/shell"
import dynamic from "next/dynamic"

const ShellSceneInsetLazy = dynamic(
  () =>
    import("@modules/shell/components/shell-scene-inset").then((module) => ({
      default: module.ShellSceneInset,
    })),
  { ssr: false }
)

/** Default home route: game canvas in the shell inset. */
export function HomePageClient() {
  return (
    <ShellPageClient>
      <ShellSceneInsetLazy />
    </ShellPageClient>
  )
}
