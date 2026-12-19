"use client"

import { ShellPageClient } from "@features/app-shell"
import dynamic from "next/dynamic"

const ShellSettingsPage = dynamic(
  () =>
    import("@modules/shell").then((module) => ({
      default: module.ShellSettingsPage,
    })),
  { ssr: false }
)

export function SettingsPageClient() {
  return (
    <ShellPageClient>
      <ShellSettingsPage />
    </ShellPageClient>
  )
}
