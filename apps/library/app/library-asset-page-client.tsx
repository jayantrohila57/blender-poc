"use client"

import {
  type AssetCatalogueProperty,
  assetCatalogueEntryById,
} from "@assets/catalogue"
import { showcaseHasShowcase } from "@assets/showcase"
import {
  InspectorAccordion,
  InspectorAccordionSection,
} from "@features/inspector"
import { InspectorPropertyGrid } from "@features/property-editor"
import { Button } from "@workspace/ui/components/button"
import dynamic from "next/dynamic"
import Link from "next/link"
import { assetHref, libraryCategories, libraryCategory } from "./library-data"
import { LibraryPageHeader } from "./library-page-header"

const ShowcaseWorkspace = dynamic(
  () =>
    import("@/components/showcase/showcase-workspace").then(
      (module) => module.ShowcaseWorkspace
    ),
  {
    ssr: false,
    loading: () => (
      <div className="bg-muted/30 h-[min(65vh,48rem)] min-h-80 w-full animate-pulse rounded-lg border" />
    ),
  }
)

function AssetPreview({ id, from }: { id: string; from?: string }) {
  if (showcaseHasShowcase(id)) {
    return <ShowcaseWorkspace key={id} assetId={id} from={from} />
  }

  return (
    <>
      {id === "ui:inspector-accordion" ? (
        <div className="bg-muted/30 flex min-h-64 items-center justify-center rounded-xl border p-6">
          <div className="bg-background w-full max-w-sm rounded-lg border px-4">
            <InspectorAccordion defaultOpen={["example"]}>
              <InspectorAccordionSection value="example" title="Display">
                <p className="text-muted-foreground pb-4 text-sm">
                  An expandable section for inspector controls.
                </p>
              </InspectorAccordionSection>
              <InspectorAccordionSection value="details" title="Details">
                <p className="text-muted-foreground pb-4 text-sm">
                  Sections can be opened independently.
                </p>
              </InspectorAccordionSection>
            </InspectorAccordion>
          </div>
        </div>
      ) : id === "ui:property-row" ? (
        <div className="bg-muted/30 flex min-h-64 items-center justify-center rounded-xl border p-6">
          <div className="bg-background w-full max-w-sm rounded-lg border p-4">
            <InspectorPropertyGrid
              items={[
                { label: "Position", value: "0, 0, 0" },
                { label: "Scale", value: "1.0" },
                { label: "Visible", value: "Yes" },
              ]}
            />
          </div>
        </div>
      ) : id.startsWith("material:") ? (
        <div className="bg-muted/30 text-muted-foreground flex min-h-64 items-center justify-center rounded-xl border p-6 text-center text-sm">
          This material has no registered voxel block for a showcase preview.
        </div>
      ) : (
        <div className="bg-muted/30 text-muted-foreground flex min-h-64 items-center justify-center rounded-xl border p-6 text-center text-sm">
          This layout is used by the application shell. Open Game or Lab to see
          it in context.
        </div>
      )}
    </>
  )
}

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
  const values = propertyDefaults(entry?.properties)

  if (!entry) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground text-sm">Asset not found.</p>
        <Button className="mt-4" render={<Link href="/" />}>
          Catalogue
        </Button>
      </div>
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
  const usesShowcase = showcaseHasShowcase(entry.id)

  return (
    <div className="flex w-full flex-col gap-6 p-6">
      <div className="flex flex-col gap-3 border-b pb-6">
        {from && from !== `/categories/${libraryCategory(entry)}` && (
          <Button
            variant="link"
            className="h-auto p-0"
            render={<Link href={back} />}
          >
            ← Back to results
          </Button>
        )}
        <LibraryPageHeader
          title={entry.title}
          description={entry.description}
        />
      </div>

      <AssetPreview id={entry.id} from={from} />

      {!usesShowcase ? (
        <InspectorAccordion defaultOpen={["metadata"]}>
          <InspectorAccordionSection title="Asset properties" value="metadata">
            <InspectorPropertyGrid
              items={Object.entries(values).map(([key, value]) => ({
                label: key,
                value: String(value),
              }))}
            />
          </InspectorAccordionSection>
        </InspectorAccordion>
      ) : null}

      <nav
        className="flex max-w-3xl justify-between gap-4 border-t pt-6 text-sm"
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
    </div>
  )
}
