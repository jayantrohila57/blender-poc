"use client"

import {
  type AssetCatalogueProperty,
  assetCatalogueEntryById,
} from "@assets/catalogue"
import { ShellPageClient } from "@features/app-shell"
import {
  InspectorAccordion,
  InspectorAccordionSection,
} from "@features/inspector"
import { InspectorPropertyGrid } from "@features/property-editor"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"
import Link from "next/link"
import { useMemo, useState } from "react"

type LibraryAssetPageClientProps = Readonly<{
  assetId: string
}>

function propertyDefaults(
  properties: readonly AssetCatalogueProperty[] | undefined
): Record<string, boolean | number | string> {
  if (!properties) return {}
  return Object.fromEntries(
    properties.map((property) => [property.id, property.defaultValue])
  )
}

export function LibraryAssetPageClient({
  assetId,
}: LibraryAssetPageClientProps) {
  const entry = assetCatalogueEntryById(assetId)
  const defaults = useMemo(
    () => propertyDefaults(entry?.properties),
    [entry?.properties]
  )
  const [values, setValues] =
    useState<Record<string, boolean | number | string>>(defaults)

  if (!entry) {
    return (
      <ShellPageClient>
        <div className="p-6">
          <p className="text-muted-foreground text-sm">Asset not found.</p>
          <Button className="mt-4" render={<Link href="/" />}>
            Catalogue
          </Button>
        </div>
      </ShellPageClient>
    )
  }

  const previewRows = Object.entries(values).map(([key, value]) => ({
    label: key,
    value: String(value),
  }))

  return (
    <ShellPageClient>
      <div className="mx-auto grid w-full max-w-6xl gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-4">
          <Button
            variant="link"
            className="h-auto p-0"
            render={<Link href="/" />}
          >
            Catalogue
          </Button>
          <header className="space-y-1">
            <h1 className="text-2xl font-semibold">{entry.title}</h1>
            <p className="text-muted-foreground text-sm">{entry.description}</p>
          </header>

          <div
            className="bg-muted/30 border-border relative flex min-h-56 items-center justify-center rounded-xl border"
            data-slot="library-asset-preview"
          >
            {entry.id.startsWith("material:") ||
            entry.id.startsWith("block:") ? (
              <div
                className="size-24 rounded-lg border shadow-sm"
                style={{
                  background:
                    typeof values.swatch === "string"
                      ? values.swatch
                      : typeof values.opacity === "number"
                        ? `color-mix(in srgb, #6d7f5a ${Math.round(values.opacity * 100)}%, transparent)`
                        : "#6d7f5a",
                }}
              />
            ) : (
              <p className="text-muted-foreground text-sm">
                UI composition preview — open Game or Lab for live context.
              </p>
            )}
          </div>

          {entry.variants?.length ? (
            <p className="text-muted-foreground text-xs">
              Variants:{" "}
              {entry.variants.map((variant) => variant.label).join(", ")}
            </p>
          ) : null}
        </div>

        <aside className="space-y-4">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => setValues(defaults)}
          >
            Reset preview
          </Button>

          <InspectorAccordion defaultOpen={["properties", "metadata"]}>
            <InspectorAccordionSection title="Properties" value="properties">
              <div className="space-y-3">
                {(entry.properties ?? []).map((property) => (
                  <div key={property.id} className="space-y-1">
                    <Label htmlFor={property.id}>{property.label}</Label>
                    {property.type === "boolean" ? (
                      <Switch
                        id={property.id}
                        checked={Boolean(values[property.id])}
                        onCheckedChange={(checked) =>
                          setValues((previous) => ({
                            ...previous,
                            [property.id]: checked,
                          }))
                        }
                      />
                    ) : property.type === "color" ? (
                      <Input
                        id={property.id}
                        type="color"
                        value={String(values[property.id] ?? "#000000")}
                        onChange={(event) =>
                          setValues((previous) => ({
                            ...previous,
                            [property.id]: event.target.value,
                          }))
                        }
                      />
                    ) : (
                      <Input
                        id={property.id}
                        type="number"
                        value={Number(values[property.id])}
                        min={property.min}
                        max={property.max}
                        step={property.step}
                        onChange={(event) =>
                          setValues((previous) => ({
                            ...previous,
                            [property.id]: Number(event.target.value),
                          }))
                        }
                      />
                    )}
                  </div>
                ))}
              </div>
            </InspectorAccordionSection>
            <InspectorAccordionSection title="Metadata" value="metadata">
              <InspectorPropertyGrid
                items={[
                  { label: "ID", value: entry.id },
                  { label: "Category", value: entry.category },
                  ...previewRows,
                ]}
              />
            </InspectorAccordionSection>
          </InspectorAccordion>
        </aside>
      </div>
    </ShellPageClient>
  )
}
