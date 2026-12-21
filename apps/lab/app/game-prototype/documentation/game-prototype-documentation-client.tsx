"use client"

import { SHELL_INSET_MAIN_CLASS } from "@features/header"
import { SidebarInset } from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import Link from "next/link"
import { GamePrototypeNav } from "@/components/game-prototype/game-prototype-nav"
import { LabShellLayout } from "@/components/lab-shell-layout"

export function GamePrototypeDocumentationClient() {
  return (
    <LabShellLayout>
      <SidebarInset
        className={cn(SHELL_INSET_MAIN_CLASS, "min-h-0 min-w-0 flex-1")}
      >
        <GamePrototypeNav />
        <div className="mx-auto max-w-2xl space-y-4 p-6 text-sm">
          <h1 className="text-xl font-semibold">Documentation</h1>
          <p className="text-muted-foreground">
            The Game Prototype composes production world, player, gameplay,
            abilities, interactions, map, and scene modules into one Lab
            session. See repository docs:
          </p>
          <ul className="list-disc space-y-1 ps-5">
            <li>
              <code>docs/game/game-prototype.md</code>
            </li>
            <li>
              <code>docs/game/game-runtime.md</code>
            </li>
            <li>
              <code>docs/game/system-integration-matrix.md</code>
            </li>
          </ul>
          <p>
            <Link className="underline" href="/game-prototype/play">
              Open Play workspace
            </Link>
          </p>
        </div>
      </SidebarInset>
    </LabShellLayout>
  )
}
