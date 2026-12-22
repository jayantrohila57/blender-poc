import { ASSET_CATALOGUE_ENTRIES } from "@assets/catalogue"
import { LibraryList } from "../library-list"
export default async function Browse({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>
}) {
  const { q = "", category = "" } = await searchParams
  return (
    <LibraryList
      title="All assets"
      description="Browse everything in the catalogue."
      entries={ASSET_CATALOGUE_ENTRIES}
      query={q}
      category={category}
      allowCategory
      path="/browse"
    />
  )
}
