"use client"

import {
  SHELL_SETTINGS_DEFAULT_TAB,
  SHELL_SETTINGS_TAB_LABEL,
  SHELL_SETTINGS_TABS,
} from "@modules/shell/shell-settings.constants"
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import {
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@workspace/ui/components/tabs"
import dynamic from "next/dynamic"
import { type ReactNode, Suspense } from "react"

const ThemeSettingsAppearancePanel = dynamic(
  () =>
    import("@modules/theme/components/theme-settings-appearance-panel").then(
      (module) => ({
        default: module.ThemeSettingsAppearancePanel,
      })
    ),
  { ssr: false }
)

const SceneViewportSettingsPanel = dynamic(
  () =>
    import("@modules/scene/components/scene-viewport-settings-panel").then(
      (module) => ({
        default: module.SceneViewportSettingsPanel,
      })
    ),
  { ssr: false }
)

const ShellSettingsGamePanel = dynamic(
  () =>
    import("@modules/shell/components/shell-settings-game-panel").then(
      (module) => ({
        default: module.ShellSettingsGamePanel,
      })
    ),
  { ssr: false }
)

const PlayerSettingsControlsPanel = dynamic(
  () =>
    import("@modules/player/components/player-settings-controls-panel").then(
      (module) => ({
        default: module.PlayerSettingsControlsPanel,
      })
    ),
  { ssr: false }
)

function ShellSettingsPanelFallback() {
  return (
    <output className="text-muted-foreground block text-sm">Loading…</output>
  )
}

function ShellSettingsTabPanels(): ReactNode {
  return (
    <>
      <TabsPanel className="min-w-0 outline-none" value="appearance">
        <Suspense fallback={<ShellSettingsPanelFallback />}>
          <ThemeSettingsAppearancePanel />
        </Suspense>
      </TabsPanel>
      <TabsPanel className="min-w-0 outline-none" value="viewport">
        <Suspense fallback={<ShellSettingsPanelFallback />}>
          <SceneViewportSettingsPanel />
        </Suspense>
      </TabsPanel>
      <TabsPanel className="min-w-0 outline-none" value="controls">
        <Suspense fallback={<ShellSettingsPanelFallback />}>
          <PlayerSettingsControlsPanel />
        </Suspense>
      </TabsPanel>
      <TabsPanel className="min-w-0 outline-none" value="game">
        <Suspense fallback={<ShellSettingsPanelFallback />}>
          <ShellSettingsGamePanel />
        </Suspense>
      </TabsPanel>
    </>
  )
}

export function ShellSettingsDialog({
  children,
}: Readonly<{
  children: ReactNode
}>) {
  return (
    <Dialog>
      {children}
      <DialogPopup
        bottomStickOnMobile={false}
        className="flex max-h-[min(32rem,85vh)] min-h-0 max-w-2xl flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
        showCloseButton
      >
        <DialogHeader className="border-border shrink-0 border-b px-6 py-4 pb-4">
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>
            UI appearance and game options for this session.
          </DialogDescription>
        </DialogHeader>
        <DialogPanel className="min-h-0 flex-1 p-0" scrollFade={false}>
          <Tabs
            className="flex min-h-[18rem] flex-row gap-0"
            defaultValue={SHELL_SETTINGS_DEFAULT_TAB}
            orientation="vertical"
          >
            <div className="border-border flex w-40 shrink-0 flex-col border-r px-2 py-3">
              <TabsList
                className="h-auto w-full flex-col items-stretch gap-0.5 bg-transparent p-0"
                variant="underline"
              >
                {SHELL_SETTINGS_TABS.map((tab) => (
                  <TabsTab
                    className="w-full justify-start px-2"
                    key={tab}
                    value={tab}
                  >
                    {SHELL_SETTINGS_TAB_LABEL[tab]}
                  </TabsTab>
                ))}
              </TabsList>
            </div>
            <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-6">
              <ShellSettingsTabPanels />
            </div>
          </Tabs>
        </DialogPanel>
      </DialogPopup>
    </Dialog>
  )
}
