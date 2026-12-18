"use client"

import {
  InspectorPropertyBlock,
  InspectorPropertyRow,
  InspectorPropertySeparator,
} from "@modules/_shared/components/inspector-property-row"
import { SCENE_VIEW_ZOOM } from "@modules/scene/scene-view.constants"
import { useSceneViewStore } from "@modules/scene/stores/scene-view-store"
import { sceneFormatViewZoomPercent } from "@modules/scene/utils/scene-format-view-zoom"
import { Button } from "@workspace/ui/components/button"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Slider } from "@workspace/ui/components/slider"
import { MinusIcon, PlusIcon } from "lucide-react"

export function SceneViewportSettingsPanel() {
  const viewZoom = useSceneViewStore((state) => state.viewZoom)
  const setViewZoom = useSceneViewStore((state) => state.setViewZoom)
  const zoomIn = useSceneViewStore((state) => state.zoomIn)
  const zoomOut = useSceneViewStore((state) => state.zoomOut)

  return (
    <div
      className="flex w-full max-w-md flex-col gap-4"
      data-slot="scene-viewport-settings-panel"
    >
      <Field className="w-full">
        <FieldLabel>Camera zoom</FieldLabel>
        <FieldDescription>
          Scales the isometric view without moving the playfield.
        </FieldDescription>
      </Field>

      <InspectorPropertyRow
        label="Scale"
        value={sceneFormatViewZoomPercent(viewZoom)}
      />
      <InspectorPropertySeparator />
      <InspectorPropertyBlock label="Adjust">
        <div className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
          <Button
            aria-label="Zoom out"
            onClick={zoomOut}
            size="icon-sm"
            type="button"
            variant="outline"
          >
            <MinusIcon className="size-4" />
          </Button>
          <Slider
            className="min-w-0"
            getAriaLabel={() => "Viewport zoom"}
            max={SCENE_VIEW_ZOOM.max}
            min={SCENE_VIEW_ZOOM.min}
            onValueChange={(values) => {
              const next = Array.isArray(values) ? values[0] : values
              if (typeof next === "number") {
                setViewZoom(next)
              }
            }}
            step={0.05}
            value={[viewZoom]}
          />
          <Button
            aria-label="Zoom in"
            onClick={zoomIn}
            size="icon-sm"
            type="button"
            variant="outline"
          >
            <PlusIcon className="size-4" />
          </Button>
        </div>
      </InspectorPropertyBlock>
    </div>
  )
}
