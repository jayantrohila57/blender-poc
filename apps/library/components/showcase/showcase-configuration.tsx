"use client"

import {
  SHOWCASE_LIGHTING_PRESETS,
  SHOWCASE_WEATHER_PRESETS,
  type ShowcaseDefinition,
  type ShowcasePreviewConfiguration,
} from "@assets/showcase"
import { Label } from "@workspace/ui/components/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Switch } from "@workspace/ui/components/switch"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group"

type ShowcaseConfigurationProps = Readonly<{
  definition: ShowcaseDefinition
  configuration: ShowcasePreviewConfiguration
  onConfigurationChange: (patch: Partial<ShowcasePreviewConfiguration>) => void
}>

export function ShowcaseConfiguration({
  definition,
  configuration,
  onConfigurationChange,
}: ShowcaseConfigurationProps) {
  const { conditions } = definition

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <h2 className="text-sm font-medium">Preview configuration</h2>
      <dl className="grid gap-3 text-sm sm:grid-cols-[minmax(7rem,auto)_1fr] sm:items-center">
        <Label>Camera</Label>
        <Select
          value={configuration.camera}
          onValueChange={(value) =>
            onConfigurationChange({
              camera: value as ShowcasePreviewConfiguration["camera"],
            })
          }
        >
          <SelectTrigger className="w-full max-w-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {conditions.cameras.map((camera) => (
              <SelectItem key={camera} value={camera}>
                {camera.charAt(0).toUpperCase() + camera.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Label>Lighting</Label>
        <ToggleGroup
          value={[configuration.lighting]}
          onValueChange={(value) => {
            const next = Array.isArray(value) ? value[0] : value
            if (typeof next !== "string" || !next) return
            if (
              !conditions.lighting.includes(
                next as typeof configuration.lighting
              )
            ) {
              return
            }
            onConfigurationChange({
              lighting: next as ShowcasePreviewConfiguration["lighting"],
            })
          }}
          className="flex-wrap"
        >
          {conditions.lighting.map((lighting) => (
            <ToggleGroupItem key={lighting} value={lighting}>
              {SHOWCASE_LIGHTING_PRESETS[lighting].label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        {conditions.weather.length > 1 ? (
          <>
            <Label>Weather</Label>
            <Select
              value={configuration.weather}
              onValueChange={(value) =>
                onConfigurationChange({
                  weather: value as ShowcasePreviewConfiguration["weather"],
                })
              }
            >
              <SelectTrigger className="w-full max-w-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {conditions.weather.map((weather) => (
                  <SelectItem key={weather} value={weather}>
                    {SHOWCASE_WEATHER_PRESETS[weather].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        ) : null}

        <Label>Viewport grid size</Label>
        <Select
          value={String(configuration.gridSize)}
          onValueChange={(value) =>
            onConfigurationChange({
              gridSize: Number(
                value
              ) as ShowcasePreviewConfiguration["gridSize"],
            })
          }
        >
          <SelectTrigger className="w-full max-w-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {conditions.gridSizes.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size} × {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {conditions.showGrid ? (
          <>
            <Label htmlFor="showcase-grid">Show grid</Label>
            <Switch
              id="showcase-grid"
              checked={configuration.showGrid}
              onCheckedChange={(checked) =>
                onConfigurationChange({ showGrid: checked })
              }
            />
          </>
        ) : null}

        {conditions.previewOpacity ? (
          <>
            <Label htmlFor="showcase-opacity">Material opacity</Label>
            <input
              id="showcase-opacity"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={configuration.previewOpacity}
              onChange={(event) =>
                onConfigurationChange({
                  previewOpacity: Number(event.target.value),
                })
              }
              className="max-w-xs"
            />
          </>
        ) : null}
      </dl>
    </div>
  )
}
