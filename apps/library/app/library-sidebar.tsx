"use client"

import { ASSET_CATALOGUE_ENTRIES } from "@assets/catalogue"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@workspace/ui/components/sidebar"
import {
  BoxesIcon,
  BoxIcon,
  ChevronDownIcon,
  ComponentIcon,
  GlobeIcon,
  HouseIcon,
  LandmarkIcon,
  LayoutGridIcon,
  MountainIcon,
  PaletteIcon,
  PanelsTopLeftIcon,
  PlayIcon,
  SearchIcon,
  SettingsIcon,
  SunMoonIcon,
  TreesIcon,
  ZapIcon,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { assetHref, libraryCategories, libraryCategory } from "./library-data"

const groupNames: Record<string, string> = {
  World: "World Assets",
  Gameplay: "Game Assets",
  "Visuals & Audio": "Presentation",
  "Design System": "Design System",
}
const categoryIcons: Record<string, typeof BoxesIcon> = {
  blocks: MountainIcon,
  "construction-blocks": BoxesIcon,
  "fluid-blocks": GlobeIcon,
  "nature-blocks": TreesIcon,
  "gameplay-objects": ZapIcon,
  materials: PaletteIcon,
  "terrain-environments": MountainIcon,
  "vegetation-structures": TreesIcon,
  structures: LandmarkIcon,
  environments: GlobeIcon,
  "abilities-elemental": ZapIcon,
  animations: PlayIcon,
  "ui-components": ComponentIcon,
  features: PanelsTopLeftIcon,
}
const groups = Object.keys(groupNames)

export function LibrarySidebar({ onSearch }: { onSearch: () => void }) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
  const { resolvedTheme, setTheme } = useTheme()
  const [openCategories, setOpenCategories] = useState<string[]>([])
  const [loaded, setLoaded] = useState(false)
  const closeMobile = () => {
    if (isMobile) setOpenMobile(false)
  }
  const asset = ASSET_CATALOGUE_ENTRIES.find(
    (entry) =>
      pathname === `/assets/${encodeURIComponent(entry.id)}` ||
      pathname === `/assets/${entry.id}`
  )
  const activeCategory = asset
    ? libraryCategory(asset)
    : pathname.startsWith("/categories/")
      ? pathname.slice(12)
      : ""
  useEffect(() => {
    try {
      const savedCategories = JSON.parse(
        localStorage.getItem("library-sidebar-categories") ?? "null"
      )
      if (Array.isArray(savedCategories))
        setOpenCategories(
          savedCategories.filter((id): id is string => typeof id === "string")
        )
    } catch {
      /* Use defaults when saved preferences are invalid. */
    }
    setLoaded(true)
  }, [])
  useEffect(() => {
    if (loaded && asset && activeCategory && pathname)
      setOpenCategories((current) =>
        current.includes(activeCategory)
          ? current
          : [...current, activeCategory]
      )
  }, [loaded, asset, activeCategory, pathname])
  useEffect(() => {
    if (loaded)
      localStorage.setItem(
        "library-sidebar-categories",
        JSON.stringify(openCategories)
      )
  }, [loaded, openCategories])
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-3 border-b p-3 group-data-[collapsible=icon]:px-2">
        <div className="flex min-w-0 items-center gap-2">
          <BoxIcon className="size-4 shrink-0" />
          <Link
            href="/"
            onClick={closeMobile}
            className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden"
          >
            <span className="block truncate text-sm font-semibold">
              Cube Library
            </span>
            <span className="text-muted-foreground block truncate text-xs">
              Asset catalogue
            </span>
          </Link>
          <SidebarTrigger className="group-data-[collapsible=icon]:hidden" />
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Search library"
              onClick={() => {
                closeMobile()
                onSearch()
              }}
              className="h-9 border"
            >
              <SearchIcon />
              <span className="flex-1">Search</span>
              <kbd className="text-muted-foreground text-xs group-data-[collapsible=icon]:hidden">
                ⌘ K
              </kbd>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="gap-1">
        <SidebarGroup>
          <SidebarGroupLabel>General</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {[
                { href: "/", label: "Overview", icon: HouseIcon },
                { href: "/browse", label: "All assets", icon: LayoutGridIcon },
              ].map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    className="h-9"
                    render={<Link href={item.href} onClick={closeMobile} />}
                    isActive={pathname === item.href}
                    tooltip={item.label}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {groups.map((group) => {
          const categories = libraryCategories.filter(
            (category) => category.group === group
          )
          if (!categories.length) return null
          return (
            <SidebarGroup key={group}>
              <SidebarGroupLabel>{groupNames[group]}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {categories.map((category) => {
                    const Icon = categoryIcons[category.id] ?? BoxesIcon
                    const label =
                      category.id === "ui-components"
                        ? "Components"
                        : category.label
                    return (
                      <SidebarMenuItem key={category.id}>
                        <SidebarMenuButton
                          render={
                            <Link
                              href={`/categories/${category.id}`}
                              onClick={closeMobile}
                            />
                          }
                          className="h-9"
                          isActive={activeCategory === category.id}
                          tooltip={label}
                        >
                          <Icon />
                          <span>{label}</span>
                        </SidebarMenuButton>
                        <SidebarMenuAction
                          aria-label={`${openCategories.includes(category.id) ? "Collapse" : "Expand"} ${label}`}
                          aria-expanded={openCategories.includes(category.id)}
                          onClick={() =>
                            setOpenCategories((current) =>
                              current.includes(category.id)
                                ? current.filter((id) => id !== category.id)
                                : [...current, category.id]
                            )
                          }
                        >
                          <ChevronDownIcon
                            className={
                              openCategories.includes(category.id)
                                ? ""
                                : "-rotate-90"
                            }
                          />
                        </SidebarMenuAction>
                        {openCategories.includes(category.id) && (
                          <SidebarMenuSub>
                            {category.entries.map((entry) => (
                              <SidebarMenuSubItem key={entry.id}>
                                <SidebarMenuSubButton
                                  render={
                                    <Link
                                      href={assetHref(entry.id)}
                                      onClick={closeMobile}
                                    />
                                  }
                                  isActive={asset?.id === entry.id}
                                >
                                  <Icon />
                                  <span className="capitalize">
                                    {entry.title}
                                  </span>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            ))}
                          </SidebarMenuSub>
                        )}
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )
        })}
      </SidebarContent>
      <SidebarFooter className="border-t p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="h-9"
              tooltip="Appearance"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              <SunMoonIcon />
              <span>Appearance</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="h-9"
              render={<Link href="/settings" onClick={closeMobile} />}
              isActive={pathname === "/settings"}
              tooltip="Settings"
            >
              <SettingsIcon />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
