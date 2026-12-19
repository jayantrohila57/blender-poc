"use client"

import dynamic from "next/dynamic"
import { LibraryShellClientLazy } from "@/components/library-shell-client"

const ShellSettingsPage = dynamic(
  () =>
    import("@modules/shell").then((module) => ({
      default: module.ShellSettingsPage,
    })),
  { ssr: false }
)

export function SettingsPageClient() {
  return (
    <LibraryShellClientLazy insetTitle="Settings">
      <ShellSettingsPage />
    </LibraryShellClientLazy>
  )
}
