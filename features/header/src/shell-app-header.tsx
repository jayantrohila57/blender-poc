"use client"

import { cn } from "@workspace/ui/lib/utils"
import { SHELL_INSET_HEADER_CLASS } from "./shell.constants"

export function ShellAppHeader({ title }: Readonly<{ title: string }>) {
  return (
    <header className={cn(SHELL_INSET_HEADER_CLASS)}>
      <span className="text-sm font-medium tracking-tight">{title}</span>
    </header>
  )
}
