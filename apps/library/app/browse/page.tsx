import { GAME_LIBRARY_ENTRIES } from "@assets/registry"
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
      entries={GAME_LIBRARY_ENTRIES}
      query={q}
      category={category}
      allowCategory
      path="/browse"
    />
  )
}
