import { ASSET_CATALOGUE_ENTRIES } from "@assets/catalogue"
import { LibraryList } from "../library-list"
export default async function Search({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>
}) {
  const { q = "", category = "" } = await searchParams
  return (
    <LibraryList
      title="Search"
      description="Search the catalogue by name, category, ID, tag or variant."
      entries={ASSET_CATALOGUE_ENTRIES}
      query={q}
      category={category}
      allowCategory
      path="/search"
    />
  )
}
