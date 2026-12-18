"use client"

import dynamic from "next/dynamic"
import type { ReactNode } from "react"

const ShellAppLayout = dynamic(
  () =>
    import("@modules/shell/components/shell-app-layout").then((module) => ({
      default: module.ShellAppLayout,
    })),
  {
    ssr: false,
    loading: () => (
      <output
        className="bg-background block min-h-svh w-full"
        aria-busy="true"
        aria-label="Loading application shell"
      />
    ),
  }
)

type ShellPageClientProps = Readonly<{
  children: ReactNode
}>

export function ShellPageClient({ children }: ShellPageClientProps) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <ShellAppLayout>{children}</ShellAppLayout>
    </div>
  )
}
