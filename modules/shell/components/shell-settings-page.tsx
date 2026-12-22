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
import { useIsMobile } from "@workspace/ui/hooks/use-media-query"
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
    import("@modules/player").then((module) => ({
      default: module.PlayerSettingsControlsPanel,
    })),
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
  const mobile = useIsMobile()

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
          className="flex h-full min-h-0 flex-col gap-0 md:flex-row"
          defaultValue={activeTab}
          key={activeTab}
          orientation={mobile ? "horizontal" : "vertical"}
        >
          <div className="border-border flex w-full shrink-0 border-b px-2 py-2 md:w-40 md:flex-col md:border-r md:border-b-0 md:py-3">
            <TabsList
              className="h-auto w-full items-stretch gap-0.5 overflow-x-auto bg-transparent p-0 md:flex-col"
              variant="underline"
            >
              {SHELL_SETTINGS_TABS.map((tab) => (
                <TabsTab
                  className="shrink-0 justify-center px-2 text-xs md:w-full md:justify-start md:text-sm"
                  key={tab}
                  value={tab}
                >
                  {SHELL_SETTINGS_TAB_LABEL[tab]}
                </TabsTab>
              ))}
            </TabsList>
          </div>
          <ScrollArea className="min-h-0 min-w-0 flex-1" overscrollContain>
            <div className="p-4 sm:p-6">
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
