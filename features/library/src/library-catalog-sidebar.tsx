"use client"

import {
  SHELL_CHROME_FOOTER_CLASS,
  SHELL_CHROME_HEADER_CLASS,
  SHELL_SIDEBAR_CHROME_OVERRIDE_CLASS,
} from "@features/header"
import { SHELL_SETTINGS_PATH } from "@features/sidebar/shell-settings.constants"
import { Input } from "@workspace/ui/components/input"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
} from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import { type LucideIcon, SearchIcon, Settings2Icon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export type LibrarySidebarCategoryItem = Readonly<{
  slug: string
  label: string
  href: string
  icon: LucideIcon
  count?: number
}>

export type LibrarySidebarGroupItem = Readonly<{
  id: string
  label: string
  categories: readonly LibrarySidebarCategoryItem[]
}>

type LibraryCatalogSidebarProps = Readonly<{
  appLabel: string
  groups: readonly LibrarySidebarGroupItem[]
  searchQuery: string
  onSearchQueryChange: (value: string) => void
  activeCategorySlug?: string
}>

export function LibraryCatalogSidebar({
  appLabel,
  groups,
  searchQuery,
  onSearchQueryChange,
  activeCategorySlug,
}: LibraryCatalogSidebarProps) {
  const pathname = usePathname()
  const settingsActive = pathname === SHELL_SETTINGS_PATH

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader
        className={cn(
          SHELL_CHROME_HEADER_CLASS,
          SHELL_SIDEBAR_CHROME_OVERRIDE_CLASS,
          "gap-2"
        )}
      >
        <SidebarTrigger className="hidden md:inline-flex" />
        <div
          className="flex min-w-0 flex-1 flex-col group-data-[collapsible=icon]:hidden"
          data-slot="library-sidebar-brand"
        >
          <span className="text-sm font-semibold tracking-tight">Cube</span>
          <span className="text-muted-foreground truncate text-xs">
            {appLabel}
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent className="gap-0 overflow-hidden p-0">
        <div className="shrink-0 p-2 pb-0 group-data-[collapsible=icon]:hidden">
          <div className="relative">
            <SearchIcon className="text-muted-foreground pointer-events-none absolute top-2.5 left-2.5 size-4" />
            <Input
              className="h-9 pl-8"
              placeholder="Search assets…"
              value={searchQuery}
              onChange={(event) => onSearchQueryChange(event.target.value)}
              aria-label="Search assets"
            />
          </div>
        </div>
        {groups.map((group) => (
          <SidebarGroup key={group.id} className="p-2 py-1">
            <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.categories.map((category) => {
                  const Icon = category.icon
                  const active =
                    activeCategorySlug === category.slug ||
                    pathname === category.href ||
                    pathname.startsWith(`${category.href}/`)
                  return (
                    <SidebarMenuItem key={category.slug}>
                      <SidebarMenuButton
                        isActive={active}
                        render={<Link href={category.href} />}
                        tooltip={category.label}
                      >
                        <Icon />
                        <span className="truncate">{category.label}</span>
                      </SidebarMenuButton>
                      {category.count !== undefined ? (
                        <SidebarMenuBadge>{category.count}</SidebarMenuBadge>
                      ) : null}
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter
        className={cn(
          SHELL_CHROME_FOOTER_CLASS,
          SHELL_SIDEBAR_CHROME_OVERRIDE_CLASS,
          "p-2"
        )}
      >
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={settingsActive}
              render={<Link href={SHELL_SETTINGS_PATH} />}
              tooltip="Settings"
            >
              <Settings2Icon />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
