"use client"

import { SHELL_SETTINGS_PATH } from "@features/sidebar/shell-settings.constants"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@workspace/ui/components/sidebar"
import { type FlaskConicalIcon, Settings2Icon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export type ShellSidebarNavItem = Readonly<{
  href: string
  label: string
  tooltip: string
  icon: typeof FlaskConicalIcon
  /** When set, item is active for any pathname under this prefix. */
  activePathPrefix?: string
}>

type ShellSettingsMenuProps = Readonly<{
  extraItems?: readonly ShellSidebarNavItem[]
}>

export function ShellSettingsMenu({ extraItems = [] }: ShellSettingsMenuProps) {
  const pathname = usePathname()
  const settingsActive = pathname === SHELL_SETTINGS_PATH

  return (
    <SidebarMenu>
      {extraItems.map((item) => {
        const Icon = item.icon
        const active =
          item.activePathPrefix !== undefined
            ? pathname === item.href ||
              pathname.startsWith(`${item.activePathPrefix}/`) ||
              pathname === item.activePathPrefix
            : item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`)
        return (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              isActive={active}
              render={<Link href={item.href} />}
              tooltip={item.tooltip}
            >
              <Icon />
              <span>{item.label}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )
      })}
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
  )
}
