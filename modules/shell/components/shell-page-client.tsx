"use client"

import dynamic from "next/dynamic"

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

export function ShellPageClient() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ShellAppLayout />
    </div>
  )
}
