import Link from "next/link"
import { libraryCategories } from "./library-data"

export function LibraryHomeClient() {
  return (
    <div className="mx-auto max-w-5xl space-y-10 p-6 sm:p-10">
      <header className="space-y-3">
        <p className="text-muted-foreground text-sm">Cube Library</p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Explore the catalogue
        </h1>
        <p className="text-muted-foreground max-w-xl text-sm">
          Browse the blocks, materials and interface components registered in
          Cube.
        </p>
        <Link
          className="text-primary inline-block text-sm underline underline-offset-4"
          href="/browse"
        >
          Browse all assets →
        </Link>
      </header>
      <section className="space-y-4">
        <h2 className="text-lg font-medium">Categories</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {libraryCategories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.id}`}
              className="hover:bg-muted/50 focus-visible:ring-ring rounded-lg border p-5 focus-visible:ring-2"
            >
              <h3 className="font-medium">{category.label}</h3>
              <p className="text-muted-foreground mt-2 text-sm">
                {category.description}
              </p>
              <p className="text-muted-foreground mt-4 text-xs">
                {category.entries.length} assets
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
