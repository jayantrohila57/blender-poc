import { notFound } from "next/navigation"
import { libraryCategories } from "../../library-data"
import { LibraryList } from "../../library-list"
export default async function Category({
  params,
  searchParams,
}: {
  params: Promise<{ categoryId: string }>
  searchParams: Promise<{ q?: string }>
}) {
  const { categoryId } = await params
  const { q = "" } = await searchParams
  const category = libraryCategories.find((item) => item.id === categoryId)
  if (!category) notFound()
  return (
    <LibraryList
      title={category.label}
      description={category.description}
      entries={category.entries}
      query={q}
      path={`/categories/${category.id}`}
    />
  )
}
