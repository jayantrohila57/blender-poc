"use client"

import { MapMinimap } from "@modules/map/components/map-minimap"
import { useMapUiPreferences } from "@modules/map/hooks/map-use-ui-preferences"
import { MAP_NORTH_LABEL } from "@modules/map/map.constants"
import type { MapCoverageSize } from "@modules/map/map.types"
import {
  mapUiPreferencesSetCoverage,
  mapUiPreferencesSetVisible,
  mapUiPreferencesToggleCoverage,
  mapUiPreferencesToggleViewportMode,
} from "@modules/map/utils/map-ui-preferences"
import { playerSetInputBlocked } from "@modules/player"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogClose,
  DialogPopup,
  DialogTrigger,
} from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"
import { EyeOffIcon, MapIcon, Maximize2Icon } from "lucide-react"
import dynamic from "next/dynamic"
import { useCallback, useState } from "react"

const MapExpanded = dynamic(
  () =>
    import("@modules/map/components/map-expanded").then((module) => ({
      default: module.MapExpanded,
    })),
  { ssr: false }
)

function mapBlockGameplay(blocked: boolean): void {
  playerSetInputBlocked(blocked)
}

type MapViewportOverlayProps = Readonly<{
  className?: string
}>

export function MapViewportOverlay({ className }: MapViewportOverlayProps) {
  const prefs = useMapUiPreferences()
  const [expandedOpen, setExpandedOpen] = useState(false)

  const onExpandedOpenChange = useCallback((open: boolean) => {
    setExpandedOpen(open)
    mapBlockGameplay(open)
  }, [])

  const setCoverage = useCallback((coverage: MapCoverageSize) => {
    mapUiPreferencesSetCoverage(coverage)
  }, [])

  if (!prefs.visible) {
    return (
      <div
        className={cn(
          "pointer-events-none absolute top-[max(0.5rem,env(safe-area-inset-top))] right-[max(0.5rem,env(safe-area-inset-right))] z-20",
          className
        )}
      >
        <Button
          type="button"
          size="icon-sm"
          variant="secondary"
          className="bg-background/80 pointer-events-auto shadow-sm backdrop-blur-sm"
          aria-label="Show minimap"
          onClick={() => mapUiPreferencesSetVisible(true)}
        >
          <MapIcon />
        </Button>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "pointer-events-none absolute top-[max(0.5rem,env(safe-area-inset-top))] right-[max(0.5rem,env(safe-area-inset-right))] z-20 flex flex-col items-end gap-1",
        className
      )}
    >
      <div className="bg-background/80 pointer-events-auto flex items-center gap-0.5 rounded-md p-0.5 shadow-sm backdrop-blur-sm">
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label="Hide minimap"
          onClick={() => mapUiPreferencesSetVisible(false)}
        >
          <EyeOffIcon className="size-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant={prefs.viewportMode === "fit" ? "secondary" : "ghost"}
          className="h-7 min-w-9 px-1.5 text-[10px]"
          aria-label={
            prefs.viewportMode === "fit"
              ? "Fit viewport to playfield"
              : "Fixed coverage viewport"
          }
          onClick={() => mapUiPreferencesToggleViewportMode()}
        >
          Fit
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="h-7 min-w-9 px-1.5 text-[10px] tabular-nums"
          aria-label={`Coverage ${prefs.coverage} by ${prefs.coverage} tiles`}
          disabled={prefs.viewportMode === "fit"}
          onClick={() => mapUiPreferencesToggleCoverage()}
        >
          {prefs.coverage}²
        </Button>
        <Dialog open={expandedOpen} onOpenChange={onExpandedOpenChange}>
          <DialogTrigger
            render={
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label="Expand map"
              >
                <Maximize2Icon className="size-4" />
              </Button>
            }
          />
          <DialogPopup
            className="flex h-[min(85dvh,40rem)] w-[min(96vw,36rem)] max-w-none flex-col gap-3 p-4"
            showCloseButton
          >
            <MapExpandedDialogHeader
              coverage={prefs.coverage}
              onCoverage={setCoverage}
            />
            <MapExpanded
              key={`expanded-${prefs.coverage}`}
              coverage={prefs.coverage}
              className="min-h-0 flex-1"
            />
            <DialogClose
              render={
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="self-end"
                >
                  Close
                </Button>
              }
            />
          </DialogPopup>
        </Dialog>
      </div>
      <div
        className="pointer-events-auto relative"
        onPointerEnter={() => mapBlockGameplay(true)}
        onPointerLeave={() => mapBlockGameplay(false)}
      >
        <p
          className="text-muted-foreground pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 text-[9px] font-medium tracking-wide"
          aria-hidden
        >
          {MAP_NORTH_LABEL}
        </p>
        <MapMinimap
          coverage={prefs.coverage}
          embedded
          showGrid
          className="size-[clamp(10.5rem,34vw,12.5rem)]"
        />
      </div>
    </div>
  )
}

type MapExpandedDialogHeaderProps = Readonly<{
  coverage: MapCoverageSize
  onCoverage: (coverage: MapCoverageSize) => void
}>

function MapExpandedDialogHeader({
  coverage,
  onCoverage,
}: MapExpandedDialogHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 pr-8">
      <p className="text-sm font-medium">World map</p>
      <div className="flex gap-1">
        <Button
          type="button"
          size="sm"
          variant={coverage === 20 ? "default" : "outline"}
          onClick={() => onCoverage(20)}
        >
          20²
        </Button>
        <Button
          type="button"
          size="sm"
          variant={coverage === 40 ? "default" : "outline"}
          onClick={() => onCoverage(40)}
        >
          40²
        </Button>
      </div>
    </div>
  )
}
