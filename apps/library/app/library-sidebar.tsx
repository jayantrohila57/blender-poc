"use client"
import { ASSET_CATALOGUE_ENTRIES } from "@assets/catalogue"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@workspace/ui/components/sidebar"
import {
  BookOpenIcon,
  BoxesIcon,
  Grid2X2Icon,
  Settings2Icon,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { libraryCategories, libraryCategory } from "./library-data"

export function LibrarySidebar() {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
  const close = () => {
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
  const [openGroups, setOpenGroups] = useState([
    "World",
    "Gameplay",
    "Visuals & Audio",
    "Design System",
  ])
  const activeGroup = libraryCategories.find(
    (category) => category.id === activeCategory
  )?.group
  useEffect(() => {
    if (activeGroup)
      setOpenGroups((groups) =>
        groups.includes(activeGroup) ? groups : [...groups, activeGroup]
      )
  }, [activeGroup])
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex h-12 justify-center border-b px-4 group-data-[collapsible=icon]:px-2">
        <Link
          href="/"
          onClick={close}
          className="truncate text-sm font-semibold"
        >
          <span className="group-data-[collapsible=icon]:hidden">
            Cube Library
          </span>
          <span className="hidden group-data-[collapsible=icon]:inline">C</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>General</SidebarGroupLabel>
          <SidebarMenu>
            {[
              { href: "/", label: "Overview", icon: BookOpenIcon },
              { href: "/browse", label: "All assets", icon: Grid2X2Icon },
            ].map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  render={<Link href={item.href} onClick={close} />}
                  isActive={pathname === item.href}
                  tooltip={item.label}
                >
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
        {["World", "Gameplay", "Visuals & Audio", "Design System"].map(
          (group) => {
            const categories = libraryCategories.filter(
              (category) => category.group === group
            )
            if (!categories.length) return null
            return (
              <SidebarGroup key={group}>
                <details
                  open={openGroups.includes(group)}
                  onToggle={(event) => {
                    const open = event.currentTarget.open
                    setOpenGroups((groups) =>
                      open
                        ? groups.includes(group)
                          ? groups
                          : [...groups, group]
                        : groups.filter((item) => item !== group)
                    )
                  }}
                >
                  <SidebarGroupLabel
                    render={<summary className="cursor-pointer" />}
                  >
                    {group}
                  </SidebarGroupLabel>
                  <SidebarMenu>
                    {categories.map((category) => (
                      <SidebarMenuItem key={category.id}>
                        <SidebarMenuButton
                          render={
                            <Link
                              href={`/categories/${category.id}`}
                              onClick={close}
                            />
                          }
                          isActive={activeCategory === category.id}
                          tooltip={category.label}
                        >
                          <BoxesIcon />
                          <span>{category.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </details>
              </SidebarGroup>
            )
          }
        )}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/settings" onClick={close} />}
              isActive={pathname === "/settings"}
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
