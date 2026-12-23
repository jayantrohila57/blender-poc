"use client"

import dynamic from "next/dynamic"
import { LibraryShellClient } from "@/components/library-shell-client"

const ShellSettingsPage = dynamic(
  () =>
    import("@modules/shell").then((module) => ({
      default: module.ShellSettingsPage,
    })),
  { ssr: false }
)

export function SettingsPageClient() {
  return (
    <LibraryShellClient insetTitle="Settings">
      <ShellSettingsPage />
    </LibraryShellClient>
  )
}
