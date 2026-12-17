"use client"

import { SCENE_VIEW_ZOOM } from "@modules/scene/scene-view.constants"
import { useSceneViewStore } from "@modules/scene/stores/scene-view-store"
import { sceneFormatViewZoomPercent } from "@modules/scene/utils/scene-format-view-zoom"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldItem, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Slider } from "@workspace/ui/components/slider"
import { MinusIcon, PlusIcon } from "lucide-react"
import type { ReactNode } from "react"

function SceneViewportInspectorSection({
  title,
  children,
}: Readonly<{
  title: string
  children: ReactNode
}>) {
  return (
    <section className="flex w-full flex-col gap-3">
      <h3 className="text-foreground text-sm font-medium">{title}</h3>
      <div className="flex flex-col gap-2.5">{children}</div>
    </section>
  )
}

export function SceneViewportInspector() {
  const viewZoom = useSceneViewStore((state) => state.viewZoom)
  const setViewZoom = useSceneViewStore((state) => state.setViewZoom)
  const zoomIn = useSceneViewStore((state) => state.zoomIn)
  const zoomOut = useSceneViewStore((state) => state.zoomOut)

  return (
    <div
      className="flex w-full min-w-0 flex-col gap-6"
      data-slot="scene-viewport-inspector"
    >
      <h2 className="text-foreground text-base font-semibold">Viewport</h2>

      <SceneViewportInspectorSection title="Zoom">
        <Field className="w-full gap-1.5">
          <FieldLabel className="text-muted-foreground text-xs font-normal">
            Scale
          </FieldLabel>
          <FieldItem className="flex w-full items-center gap-2">
            <Button
              aria-label="Zoom out"
              onClick={zoomOut}
              size="icon-sm"
              type="button"
              variant="outline"
            >
              <MinusIcon className="size-4" />
            </Button>
            <Input
              aria-readonly
              className="pointer-events-none tabular-nums text-center"
              readOnly
              tabIndex={-1}
              value={sceneFormatViewZoomPercent(viewZoom)}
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
          </FieldItem>
        </Field>

        <Slider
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
      </SceneViewportInspectorSection>
    </div>
  )
}
