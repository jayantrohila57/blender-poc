"use client"

import { ShellPageClient } from "@modules/shell"
import dynamic from "next/dynamic"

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

export function LabPageClient() {
  return (
    <ShellPageClient>
      <div className="flex h-full min-h-0 flex-1 flex-col">
        <LabShell />
      </div>
    </ShellPageClient>
  )
}
