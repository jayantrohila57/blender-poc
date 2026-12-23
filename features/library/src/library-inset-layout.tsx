"use client"

import {
  SHELL_INSET_BODY_CLASS,
  SHELL_INSET_HEADER_CLASS,
} from "@features/header"
import { ShellSidebarTrigger } from "@features/sidebar"
import { ShellAppFooter } from "@features/workspace-layout"
import { cn } from "@workspace/ui/lib/utils"
import type { ReactNode } from "react"

type LibraryInsetLayoutProps = Readonly<{
  children: ReactNode
  insetTitle: string
  footerCaption: string
}>

/** Center column with mobile sidebar trigger in the header. */
export function LibraryInsetLayout({
  children,
  insetTitle,
  footerCaption,
}: LibraryInsetLayoutProps) {
  return (
    <>
      <header className={cn(SHELL_INSET_HEADER_CLASS, "gap-2")}>
        <ShellSidebarTrigger
          side="left"
          className="shrink-0 md:hidden"
          aria-label="Open navigation"
        />
        <span className="min-w-0 truncate text-sm font-medium tracking-tight">
          {insetTitle}
        </span>
      </header>
      <div className={cn(SHELL_INSET_BODY_CLASS)}>{children}</div>
      <ShellAppFooter caption={footerCaption} />
    </>
  )
}
