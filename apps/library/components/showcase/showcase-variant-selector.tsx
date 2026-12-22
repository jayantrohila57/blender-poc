"use client"

import type {
  ShowcaseDefinition,
  ShowcaseModeId,
  ShowcaseVariantId,
} from "@assets/showcase"
import { Label } from "@workspace/ui/components/label"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group"

type ShowcaseVariantSelectorProps = Readonly<{
  definition: ShowcaseDefinition
  mode: ShowcaseModeId
  variant: ShowcaseVariantId
  onVariantChange: (variant: ShowcaseVariantId) => void
}>

export function ShowcaseVariantSelector({
  definition,
  mode,
  variant,
  onVariantChange,
}: ShowcaseVariantSelectorProps) {
  const modeDefinition = definition.modes.find((item) => item.id === mode)
  const variants = modeDefinition?.variants ?? []
  if (variants.length <= 1) return null

  return (
    <div className="flex max-w-3xl flex-col gap-2">
      <Label className="text-sm font-medium">Variants</Label>
      <ToggleGroup
        value={[variant]}
        onValueChange={(value) => {
          const next = Array.isArray(value) ? value[0] : value
          if (typeof next === "string" && next) onVariantChange(next)
        }}
        className="flex-wrap"
      >
        {variants.map((item) => (
          <ToggleGroupItem
            key={item.id}
            value={item.id}
            aria-label={item.label}
          >
            {item.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}
