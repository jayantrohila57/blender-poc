"use client"

import {
  type AssetCatalogueProperty,
  assetCatalogueCategoryLabel,
  assetCatalogueEntryById,
} from "@assets/catalogue"
import {
  InspectorAccordion,
  InspectorAccordionSection,
} from "@features/inspector"
import { LibraryBreadcrumbs } from "@features/library"
import { InspectorPropertyGrid } from "@features/property-editor"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"
import Link from "next/link"
import { useMemo, useState } from "react"
import { LibraryAssetPreview } from "@/components/library-preview/library-asset-preview"

type LibraryAssetDetailPageClientProps = Readonly<{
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

export function LibraryAssetDetailPageClient({
  assetId,
}: LibraryAssetDetailPageClientProps) {
  const entry = assetCatalogueEntryById(assetId)
  const defaults = useMemo(
    () => propertyDefaults(entry?.properties),
    [entry?.properties]
  )
  const [values, setValues] =
    useState<Record<string, boolean | number | string>>(defaults)

  if (!entry) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground text-sm">Asset not found.</p>
        <Button className="mt-4" render={<Link href="/c/blocks" />}>
          Browse blocks
        </Button>
      </div>
    )
  }

  const opacity =
    typeof values.opacity === "number"
      ? values.opacity
      : (entry.voxelPreview?.opacity ?? 1)

  const categoryHref = `/c/${entry.category}`

  return (
    <div className="mx-auto grid h-full min-h-0 w-full max-w-6xl gap-4 overflow-y-auto p-4 md:grid-cols-[minmax(0,1fr)_17rem] md:p-6">
      <div className="flex min-w-0 flex-col gap-4">
        <LibraryBreadcrumbs
          segments={[
            { label: "Library", href: "/" },
            {
              label: assetCatalogueCategoryLabel(entry.category),
              href: categoryHref,
            },
            { label: entry.title },
          ]}
        />
        <header className="space-y-1">
          <h1 className="text-lg font-semibold tracking-tight">
            {entry.title}
          </h1>
          <p className="text-muted-foreground text-sm">{entry.description}</p>
        </header>
        <div
          className="border-border relative min-h-72 overflow-hidden rounded-lg border md:min-h-96"
          data-slot="library-asset-preview"
        >
          <LibraryAssetPreview
            entry={entry}
            opacity={opacity}
            interactive
            lazy={false}
          />
        </div>
        {entry.usage ? (
          <p className="text-muted-foreground font-mono text-xs">
            {entry.usage}
          </p>
        ) : null}
      </div>

      <aside className="space-y-3">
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
              {(entry.properties?.length ?? 0) === 0 ? (
                <p className="text-muted-foreground text-xs">
                  No preview controls.
                </p>
              ) : null}
            </div>
          </InspectorAccordionSection>
          <InspectorAccordionSection title="Metadata" value="metadata">
            <InspectorPropertyGrid
              items={[
                { label: "ID", value: entry.id },
                { label: "Category", value: entry.category },
                { label: "Renderer", value: entry.previewRenderer },
                {
                  label: "Production",
                  value: entry.productionRef.kind,
                },
              ]}
            />
          </InspectorAccordionSection>
        </InspectorAccordion>
      </aside>
    </div>
  )
}
