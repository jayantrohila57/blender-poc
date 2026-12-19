import {
  assetCatalogueEntriesByCategory,
  LIBRARY_NAV_GROUPS,
  type LibraryCategorySlug,
  libraryCategoriesInGroup,
  libraryCategoriesWithAssets,
} from "@assets/catalogue"
import type { LibrarySidebarGroupItem } from "@features/library"
import { libraryCategoryIcon } from "./library-category-icons"

export function libraryBuildSidebarGroups(): readonly LibrarySidebarGroupItem[] {
  const categoriesWithAssets = new Set(libraryCategoriesWithAssets())

  return LIBRARY_NAV_GROUPS.map((group) => ({
    id: group.id,
    label: group.label,
    categories: libraryCategoriesInGroup(group.id)
      .filter((category) => categoriesWithAssets.has(category.slug))
      .map((category) => ({
        slug: category.slug,
        label: category.label,
        href: `/c/${category.slug}`,
        icon: libraryCategoryIcon(category.slug),
        count: assetCatalogueEntriesByCategory(
          category.slug as LibraryCategorySlug
        ).length,
      })),
  })).filter((group) => group.categories.length > 0)
}
