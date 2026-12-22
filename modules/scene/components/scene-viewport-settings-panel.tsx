"use client"

import { SCENE_VIEW_ZOOM } from "@modules/scene/scene-view.constants"
import { useSceneViewStore } from "@modules/scene/stores/scene-view-store"
import { sceneFormatViewZoomPercent } from "@modules/scene/utils/scene-format-view-zoom"
import { Button } from "@workspace/ui/components/button"
import { SettingsSection } from "@workspace/ui/components/settings-section"
import { Slider } from "@workspace/ui/components/slider"
import { MinusIcon, PlusIcon, RotateCcwIcon } from "lucide-react"

export function SceneViewportSettingsPanel() {
  const viewZoom = useSceneViewStore((s) => s.viewZoom)
  const setViewZoom = useSceneViewStore((s) => s.setViewZoom)
  const zoomIn = useSceneViewStore((s) => s.zoomIn)
  const zoomOut = useSceneViewStore((s) => s.zoomOut)
  const reset = useSceneViewStore((s) => s.resetViewZoom)
  return (
    <div
      data-slot="scene-viewport-settings-panel"
      className="flex min-w-0 flex-col gap-7"
    >
      <SettingsSection
        title="Camera distance"
        description="Adjust how much of the world fits on screen. The camera remains isometric."
        action={
          <Button type="button" size="sm" variant="outline" onClick={reset}>
            <RotateCcwIcon className="size-3.5" /> Reset
          </Button>
        }
      >
        <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#151b16] sm:h-56">
          <svg
            viewBox="0 0 300 180"
            aria-hidden="true"
            className="h-full w-[300px] max-w-full transition-transform"
            style={{
              transform: `scale(${viewZoom / SCENE_VIEW_ZOOM.default})`,
            }}
          >
            <path
              d="M150 28 270 90 150 152 30 90Z"
              fill="#45513d"
              stroke="#788570"
            />
            <path
              d="M70 69 190 131 M110 48 230 110 M70 111 190 49 M110 132 230 70"
              stroke="#6c7962"
              opacity=".65"
              strokeWidth=".7"
            />
            <g>
              <path d="m150 67 20 11-20 11-20-11Z" fill="#fafbf5" />
              <path d="M130 78 150 89 150 112 130 101Z" fill="#d2d9cc" />
              <path d="M150 89 170 78 170 101 150 112Z" fill="#a8b4a3" />
            </g>
          </svg>
          <span className="absolute top-3 right-3 rounded bg-[#111913]/90 px-2 py-1 text-xs font-medium text-[#e3e9de] tabular-nums">
            {sceneFormatViewZoomPercent(viewZoom)}
          </span>
        </div>
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
          <Button
            aria-label="Zoom out"
            onClick={zoomOut}
            disabled={viewZoom <= SCENE_VIEW_ZOOM.min}
            size="icon"
            type="button"
            variant="outline"
          >
            <MinusIcon />
          </Button>
          <Slider
            className="min-w-0"
            getAriaLabel={() => "Camera zoom"}
            min={SCENE_VIEW_ZOOM.min}
            max={SCENE_VIEW_ZOOM.max}
            step={0.05}
            value={[viewZoom]}
            onValueChange={(values) => {
              const next = Array.isArray(values) ? values[0] : values
              if (typeof next === "number") setViewZoom(next)
            }}
          />
          <Button
            aria-label="Zoom in"
            onClick={zoomIn}
            disabled={viewZoom >= SCENE_VIEW_ZOOM.max}
            size="icon"
            type="button"
            variant="outline"
          >
            <PlusIcon />
          </Button>
          <div className="text-muted-foreground col-start-2 flex justify-between text-xs">
            <span>Wider view</span>
            <span>Closer view</span>
          </div>
        </div>
      </SettingsSection>
      <p className="text-muted-foreground text-xs">
        Camera distance applies to the current session.
      </p>
    </div>
  )
}
