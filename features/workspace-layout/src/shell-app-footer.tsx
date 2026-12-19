"use client"

import { SHELL_INSET_FOOTER_CLASS } from "@features/header/shell.constants"
import { cn } from "@workspace/ui/lib/utils"

export function ShellAppFooter() {
  return (
    <footer className={cn(SHELL_INSET_FOOTER_CLASS)}>
      <span>Interactive 3D sandbox</span>
    </footer>
  )
}
