"use client"

import { ASSET_CATALOGUE_ENTRIES } from "@assets/catalogue"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@workspace/ui/components/breadcrumb"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { libraryCategories, libraryCategory } from "./library-data"

export function LibraryBreadcrumb() {
  const pathname = usePathname()
  const asset = ASSET_CATALOGUE_ENTRIES.find(
    (entry) =>
      pathname === `/assets/${encodeURIComponent(entry.id)}` ||
      pathname === `/assets/${entry.id}`
  )
  const category = libraryCategories.find((item) =>
    asset
      ? item.id === libraryCategory(asset)
      : pathname === `/categories/${item.id}`
  )
  const page =
    asset?.title ??
    (category?.id === "ui-components" ? "Components" : category?.label) ??
    (
      {
        "/browse": "All assets",
        "/search": "Search",
        "/settings": "Settings",
      } as Record<string, string>
    )[pathname]
  const group =
    category?.group === "World"
      ? "World Assets"
      : category?.group === "Gameplay"
        ? "Game Assets"
        : category?.group === "Visuals & Audio"
          ? "Presentation"
          : category?.group
  return (
    <Breadcrumb className="min-w-0 flex-1 overflow-hidden">
      <BreadcrumbList className="flex-nowrap overflow-hidden whitespace-nowrap">
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/" />}>Library</BreadcrumbLink>
        </BreadcrumbItem>
        {group && (
          <>
            <BreadcrumbSeparator className="hidden sm:list-item" />
            <BreadcrumbItem className="hidden sm:inline-flex">
              {group}
            </BreadcrumbItem>
          </>
        )}
        {asset && category && (
          <>
            <BreadcrumbSeparator className="hidden sm:list-item" />
            <BreadcrumbItem className="hidden sm:inline-flex">
              <BreadcrumbLink
                render={<Link href={`/categories/${category.id}`} />}
              >
                {category.id === "ui-components"
                  ? "Components"
                  : category.label}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </>
        )}
        {page && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate capitalize">
                {page}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
