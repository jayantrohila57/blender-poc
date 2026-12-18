"use client"

import { SHELL_INSET_BODY_CLASS } from "@modules/shell/shell.constants"
import { cn } from "@workspace/ui/lib/utils"
import dynamic from "next/dynamic"
import type { ReactNode } from "react"

const ShellAppHeader = dynamic(
  () =>
    import("@modules/shell/components/shell-app-header").then((module) => ({
      default: module.ShellAppHeader,
    })),
  { ssr: false }
)

const ShellAppFooter = dynamic(
  () =>
    import("@modules/shell/components/shell-app-footer").then((module) => ({
      default: module.ShellAppFooter,
    })),
  { ssr: false }
)

type ShellInsetLayoutProps = Readonly<{
  /** Active main view: game canvas, settings, tutorial, etc. */
  children: ReactNode
}>

/** Center column chrome: header, flex inset body (`children`), footer. */
export function ShellInsetLayout({ children }: ShellInsetLayoutProps) {
  return (
    <>
      <ShellAppHeader />
      <div className={cn(SHELL_INSET_BODY_CLASS)}>{children}</div>
      <ShellAppFooter />
    </>
  )
}
