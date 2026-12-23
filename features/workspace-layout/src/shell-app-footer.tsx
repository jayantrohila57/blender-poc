"use client"

import { SHELL_INSET_FOOTER_CLASS } from "@features/header"
import { cn } from "@workspace/ui/lib/utils"

export function ShellAppFooter({
  caption,
}: Readonly<{ caption: string }>) {
  return (
    <footer className={cn(SHELL_INSET_FOOTER_CLASS)}>
      <span>{caption}</span>
    </footer>
  )
}
