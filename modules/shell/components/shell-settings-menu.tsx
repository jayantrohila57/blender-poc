"use client"

import { SHELL_ABILITIES_LAB_PATH } from "@modules/shell/shell-abilities-lab.constants"
import { SHELL_LAB_PATH } from "@modules/shell/shell-lab.constants"
import { SHELL_SETTINGS_PATH } from "@modules/shell/shell-settings.constants"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@workspace/ui/components/sidebar"
import { FlaskConicalIcon, Settings2Icon, SparklesIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export function ShellSettingsMenu() {
  const pathname = usePathname()
  const settingsActive = pathname === SHELL_SETTINGS_PATH
  const labActive =
    pathname === SHELL_LAB_PATH || pathname === SHELL_ABILITIES_LAB_PATH
  const abilitiesLabActive = pathname === SHELL_ABILITIES_LAB_PATH

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          isActive={labActive}
          render={<Link href={SHELL_LAB_PATH} />}
          tooltip="Developer Lab"
        >
          <FlaskConicalIcon />
          <span>Developer Lab</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <SidebarMenuButton
          isActive={abilitiesLabActive}
          render={<Link href={SHELL_ABILITIES_LAB_PATH} />}
          tooltip="Ability Lab"
        >
          <SparklesIcon />
          <span>Ability Lab</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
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
