"use client"

import { ShellPageClient } from "@features/app-shell"
import dynamic from "next/dynamic"
import { APP_SHELL_CHROME } from "@/lib/app-shell-identity"

const ShellSettingsPage = dynamic(
  () =>
    import("@modules/shell").then((module) => ({
      default: module.ShellSettingsPage,
    })),
  { ssr: false }
)

export function SettingsPageClient() {
  return (
    <ShellPageClient {...APP_SHELL_CHROME}>
      <ShellSettingsPage />
    </ShellPageClient>
  )
}
