import {
  type LibraryCategorySlug,
  libraryCategoriesWithAssets,
} from "@assets/catalogue"
import { notFound } from "next/navigation"
import { LibraryCategoryPageClient } from "@/app/library-category-page-client"

type LibraryCategoryPageProps = Readonly<{
  params: Promise<{ category: string }>
}>

const VALID = new Set<string>(libraryCategoriesWithAssets())

export default async function LibraryCategoryPage({
  params,
}: LibraryCategoryPageProps) {
  const { category } = await params
  if (!VALID.has(category)) notFound()
  return (
    <LibraryCategoryPageClient category={category as LibraryCategorySlug} />
  )
}
