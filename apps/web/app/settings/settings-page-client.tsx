"use client"

import { ShellPageClient } from "@modules/shell"
import dynamic from "next/dynamic"

const ShellSettingsPage = dynamic(
  () =>
    import("@modules/shell/components/shell-settings-page").then((module) => ({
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
