"use client"

import { ShellLabLayout } from "@features/app-shell"
import dynamic from "next/dynamic"
import { APP_SHELL_CHROME } from "@/lib/app-shell-identity"
import { LAB_SHELL_NAV_ITEMS } from "@/lib/lab-shell-nav"

const LabShell = dynamic(
  () => import("@modules/lab").then((module) => ({ default: module.LabShell })),
  {
    ssr: false,
    loading: () => (
      <output
        className="bg-background block min-h-svh w-full"
        aria-busy="true"
        aria-label="Loading developer lab"
      />
    ),
  }
)

const LabInspectorPanel = dynamic(
  () =>
    import("../../components/lab-inspector-panel").then((module) => ({
      default: module.LabInspectorPanel,
    })),
  { ssr: false }
)

export function LabPageClient() {
  return (
    <ShellLabLayout
      extraNavItems={LAB_SHELL_NAV_ITEMS}
      {...APP_SHELL_CHROME}
    >
      <LabShell inspectorPanel={<LabInspectorPanel />} />
    </ShellLabLayout>
  )
}
