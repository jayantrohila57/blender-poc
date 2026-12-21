"use client"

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
    <>
      <ShellSettingsPage />
    </>
  )
}
