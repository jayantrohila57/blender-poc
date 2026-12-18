"use client"

import { SHELL_SETTINGS_PATH } from "@modules/shell/shell-settings.constants"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@workspace/ui/components/sidebar"
import { Settings2Icon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export function ShellSettingsMenu() {
  const pathname = usePathname()
  const isActive = pathname === SHELL_SETTINGS_PATH

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          isActive={isActive}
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
