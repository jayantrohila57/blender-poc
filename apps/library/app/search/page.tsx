import { GAME_LIBRARY_ENTRIES } from "@assets/registry"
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
      entries={GAME_LIBRARY_ENTRIES}
      query={q}
      category={category}
      allowCategory
      path="/search"
    />
  )
}
