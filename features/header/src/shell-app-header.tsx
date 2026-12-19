"use client"

import { SHELL_INSET_HEADER_CLASS } from "@features/header/shell.constants"
import { cn } from "@workspace/ui/lib/utils"

export function ShellAppHeader() {
  return (
    <header className={cn(SHELL_INSET_HEADER_CLASS)}>
      <span className="text-sm font-medium tracking-tight">Cube</span>
    </header>
  )
}
