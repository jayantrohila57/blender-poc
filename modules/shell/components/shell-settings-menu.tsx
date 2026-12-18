"use client"

import { ShellSettingsDialog } from "@modules/shell/components/shell-settings-dialog"
import { DialogTrigger } from "@workspace/ui/components/dialog"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@workspace/ui/components/sidebar"
import { Settings2Icon } from "lucide-react"

export function ShellSettingsMenu() {
  return (
    <ShellSettingsDialog>
      <SidebarMenu>
        <SidebarMenuItem>
          <DialogTrigger
            aria-label="Open settings"
            render={<SidebarMenuButton tooltip="Settings" type="button" />}
          >
            <Settings2Icon />
            <span>Settings</span>
          </DialogTrigger>
        </SidebarMenuItem>
      </SidebarMenu>
    </ShellSettingsDialog>
  )
}
