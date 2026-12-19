"use client"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { LayoutGridIcon, ListIcon } from "lucide-react"

type LibraryViewToggleProps = Readonly<{
  view: "grid" | "list"
  onViewChange: (view: "grid" | "list") => void
}>

export function LibraryViewToggle({
  view,
  onViewChange,
}: LibraryViewToggleProps) {
  return (
    <div className="bg-muted/50 inline-flex rounded-md border p-0.5">
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        className={cn(view === "grid" && "bg-background shadow-sm")}
        onClick={() => onViewChange("grid")}
        aria-pressed={view === "grid"}
        aria-label="Grid view"
      >
        <LayoutGridIcon className="size-4" />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        className={cn(view === "list" && "bg-background shadow-sm")}
        onClick={() => onViewChange("list")}
        aria-pressed={view === "list"}
        aria-label="List view"
      >
        <ListIcon className="size-4" />
      </Button>
    </div>
  )
}
