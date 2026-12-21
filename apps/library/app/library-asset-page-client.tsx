"use client"

import {
  type AssetCatalogueProperty,
  assetCatalogueEntryById,
} from "@assets/catalogue"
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
import { assetHref, libraryCategories, libraryCategory } from "./library-data"

type LibraryAssetPageClientProps = Readonly<{
  assetId: string
  from?: string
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
  from,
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
      <>
        <div className="p-6">
          <p className="text-muted-foreground text-sm">Asset not found.</p>
          <Button className="mt-4" render={<Link href="/" />}>
            Catalogue
          </Button>
        </div>
      </>
    )
  }

  const category = libraryCategories.find(
    (item) => item.id === libraryCategory(entry)
  )
  const index =
    category?.entries.findIndex((item) => item.id === entry.id) ?? -1
  const back =
    from && /^\/(browse|search|categories\/[a-z-]+)(\?|$)/.test(from)
      ? from
      : `/categories/${libraryCategory(entry)}`
  const previous = category?.entries[index - 1]
  const next = category?.entries[index + 1]

  const previewRows = Object.entries(values).map(([key, value]) => ({
    label: key,
    value: String(value),
  }))

  return (
    <>
      <div className="mx-auto grid w-full max-w-6xl gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-4">
          <Button
            variant="link"
            className="h-auto p-0"
            render={<Link href={back} />}
          >
            ← {category?.label ?? "Catalogue"}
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
                      : "#6d7f5a",
                  opacity:
                    typeof values.opacity === "number" ? values.opacity : 1,
                }}
              />
            ) : (
              <p className="text-muted-foreground text-sm">
                Metadata only. Open Game or Lab for the live component.
              </p>
            )}
          </div>

          <nav
            className="flex justify-between gap-4 text-sm"
            aria-label="Asset navigation"
          >
            {previous ? (
              <Link className="underline" href={assetHref(previous.id, from)}>
                ← {previous.title}
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link className="underline" href={assetHref(next.id, from)}>
                {next.title} →
              </Link>
            )}
          </nav>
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
    </>
  )
}
