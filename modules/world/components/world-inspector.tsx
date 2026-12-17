"use client"

import {
  worldFormatGridVisibility,
  worldFormatMeters,
  worldFormatTileCount,
} from "@modules/world/utils/world-format-inspector"
import { worldReadInspectorSnapshot } from "@modules/world/utils/world-read-inspector-snapshot"
import { Field, FieldItem, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import type { ReactNode } from "react"

function WorldInspectorReadOnlyField({
  label,
  value,
}: Readonly<{
  label: string
  value: string
}>) {
  return (
    <Field className="w-full gap-1.5">
      <FieldLabel className="text-muted-foreground text-xs font-normal">
        {label}
      </FieldLabel>
      <FieldItem className="w-full">
        <Input
          aria-readonly
          className="pointer-events-none tabular-nums"
          readOnly
          tabIndex={-1}
          value={value}
        />
      </FieldItem>
    </Field>
  )
}

function WorldInspectorSection({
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

export function WorldInspector() {
  const snapshot = worldReadInspectorSnapshot()

  return (
    <div
      className="flex w-full min-w-0 flex-col gap-6"
      data-slot="world-inspector"
    >
      <h2 className="text-foreground text-base font-semibold">World</h2>

      <WorldInspectorSection title="Dimensions">
        <WorldInspectorReadOnlyField
          label="Width"
          value={worldFormatMeters(snapshot.widthMeters)}
        />
        <WorldInspectorReadOnlyField
          label="Depth"
          value={worldFormatMeters(snapshot.depthMeters)}
        />
      </WorldInspectorSection>

      <WorldInspectorSection title="Grid">
        <WorldInspectorReadOnlyField
          label="Tile size"
          value={worldFormatMeters(snapshot.tileSizeMeters)}
        />
        <WorldInspectorReadOnlyField
          label="Tile count"
          value={worldFormatTileCount(snapshot.tileCount)}
        />
        <WorldInspectorReadOnlyField
          label="Visibility"
          value={worldFormatGridVisibility(snapshot.gridVisible)}
        />
      </WorldInspectorSection>
    </div>
  )
}
