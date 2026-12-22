import { ArrowRightIcon, ComponentIcon } from "lucide-react"
import Link from "next/link"
import { libraryCategories } from "./library-data"
import { LibraryPageHeader } from "./library-page-header"
import { LibraryVoxelThumbnail } from "./library-voxel-thumbnail"

export function LibraryHomeClient() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 p-6 sm:p-10">
      <LibraryPageHeader
        label="Library"
        title="Cube Library"
        description="Explore the shared assets, world definitions and gameplay configuration of Cube."
        actions={
          <Link
            className="hover:bg-muted focus-visible:ring-ring inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium focus-visible:ring-2"
            href="/browse"
          >
            Browse all assets <ArrowRightIcon className="size-4" />
          </Link>
        }
      />
      <div className="flex flex-col gap-12">
        {libraryCategories.map((category) => (
          <section
            key={category.id}
            className="flex flex-col gap-4 border-t pt-6"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-col gap-1">
                <p className="text-muted-foreground text-xs font-medium">
                  {category.group === "World" ? "World assets" : category.group}
                </p>
                <h2 className="text-lg font-semibold">{category.label}</h2>
                <p className="text-muted-foreground text-sm">
                  {category.description}
                </p>
              </div>
              <Link
                className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm"
                href={`/categories/${category.id}`}
              >
                View category <ArrowRightIcon className="size-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {category.entries.slice(0, 4).map((entry) => {
                const swatch = entry.properties?.find(
                  (property) => property.id === "swatch"
                )?.defaultValue
                return (
                  <Link
                    key={entry.id}
                    href={`/assets/${encodeURIComponent(entry.id)}`}
                    className="hover:bg-muted/40 focus-visible:ring-ring overflow-hidden rounded-lg border focus-visible:ring-2"
                  >
                    <div className="bg-muted/40 flex aspect-[16/10] items-center justify-center">
                      {typeof swatch === "string" ? (
                        <LibraryVoxelThumbnail
                          assetId={entry.id}
                          color={swatch}
                          opacity={Number(
                            entry.properties?.find(
                              (property) => property.id === "opacity"
                            )?.defaultValue ?? 1
                          )}
                        />
                      ) : (
                        <ComponentIcon className="text-muted-foreground size-7" />
                      )}
                    </div>
                    <p className="truncate border-t px-3 py-2 text-sm font-medium capitalize">
                      {entry.title}
                    </p>
                  </Link>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
