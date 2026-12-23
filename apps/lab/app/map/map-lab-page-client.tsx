"use client"

import { ShellLabLayout } from "@features/app-shell"
import dynamic from "next/dynamic"
import { APP_SHELL_CHROME } from "@/lib/app-shell-identity"
import { LAB_SHELL_NAV_ITEMS } from "@/lib/lab-shell-nav"

const MapLabShell = dynamic(
  () =>
    import("@modules/map").then((module) => ({ default: module.MapLabShell })),
  {
    ssr: false,
    loading: () => (
      <output
        className="bg-background block min-h-svh w-full"
        aria-busy="true"
        aria-label="Loading map lab"
      />
    ),
  }
)

export function MapLabPageClient() {
  return (
    <ShellLabLayout
      extraNavItems={LAB_SHELL_NAV_ITEMS}
      {...APP_SHELL_CHROME}
    >
      <MapLabShell />
    </ShellLabLayout>
  )
}
