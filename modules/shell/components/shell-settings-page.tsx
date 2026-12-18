"use client"

import {
  SHELL_SETTINGS_DEFAULT_TAB,
  SHELL_SETTINGS_TAB_LABEL,
  SHELL_SETTINGS_TABS,
  type ShellSettingsTab,
} from "@modules/shell/shell-settings.constants"
import { ScrollArea } from "@workspace/ui/components/scroll-area"
import {
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@workspace/ui/components/tabs"
import dynamic from "next/dynamic"
import { useSearchParams } from "next/navigation"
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

function resolveSettingsTab(value: string | null): ShellSettingsTab {
  if (value && (SHELL_SETTINGS_TABS as readonly string[]).includes(value)) {
    return value as ShellSettingsTab
  }

  return SHELL_SETTINGS_DEFAULT_TAB
}

function ShellSettingsPageContent() {
  const searchParams = useSearchParams()
  const activeTab = resolveSettingsTab(searchParams.get("tab"))

  return (
    <div
      className="flex h-full min-h-0 flex-1 flex-col overflow-hidden"
      data-slot="shell-settings-page"
    >
      <header className="border-border shrink-0 border-b px-6 py-4">
        <h1 className="text-lg font-semibold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          UI appearance and game options for this session.
        </p>
      </header>
      <div className="min-h-0 flex-1 overflow-hidden">
        <Tabs
          className="flex h-full min-h-0 flex-row gap-0"
          defaultValue={activeTab}
          key={activeTab}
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
          <ScrollArea className="min-h-0 min-w-0 flex-1" overscrollContain>
            <div className="p-6">
              <ShellSettingsTabPanels />
            </div>
          </ScrollArea>
        </Tabs>
      </div>
    </div>
  )
}

export function ShellSettingsPage() {
  return (
    <Suspense fallback={<ShellSettingsPanelFallback />}>
      <ShellSettingsPageContent />
    </Suspense>
  )
}
