"use client"

import { ShellPageClient } from "@features/app-shell"
import dynamic from "next/dynamic"
import { APP_SHELL_CHROME } from "@/lib/app-shell-identity"
import { LAB_SHELL_NAV_ITEMS } from "@/lib/lab-shell-nav"

const ShellSettingsPage = dynamic(
  () =>
    import("@modules/shell").then((module) => ({
      default: module.ShellSettingsPage,
    })),
  { ssr: false }
)

export function SettingsPageClient() {
  return (
    <ShellPageClient
      extraNavItems={LAB_SHELL_NAV_ITEMS}
      {...APP_SHELL_CHROME}
    >
      <ShellSettingsPage />
    </ShellPageClient>
  )
}
