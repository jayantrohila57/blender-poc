"use client"

import {
  SHELL_SETTINGS_DEFAULT_TAB,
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
import {
  Gamepad2Icon,
  MonitorIcon,
  PaletteIcon,
  SlidersHorizontalIcon,
} from "lucide-react"
import dynamic from "next/dynamic"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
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

const SETTINGS_META = {
  appearance: {
    title: "Appearance",
    description: "Make the interface feel at home.",
    icon: PaletteIcon,
  },
  viewport: {
    title: "Camera",
    description: "Set your preferred view of the world.",
    icon: MonitorIcon,
  },
  controls: {
    title: "Controls",
    description: "Configure keyboard, touch and controller inputs.",
    icon: Gamepad2Icon,
  },
  game: {
    title: "Gameplay",
    description: "Choose what is visible while you explore.",
    icon: SlidersHorizontalIcon,
  },
} as const

function ShellSettingsPageContent() {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const activeTab = resolveSettingsTab(searchParams.get("tab"))
  const mobile = useIsMobile()
  const selected = SETTINGS_META[activeTab]

  return (
    <div
      className="flex h-full min-h-0 flex-1 flex-col overflow-hidden"
      data-slot="shell-settings-page"
    >
      <Tabs
        className="flex h-full min-h-0 flex-col gap-0 md:flex-row"
        value={activeTab}
        orientation={mobile ? "horizontal" : "vertical"}
        onValueChange={(value) => {
          if (
            typeof value !== "string" ||
            !(SHELL_SETTINGS_TABS as readonly string[]).includes(value)
          )
            return
          const next = new URLSearchParams(searchParams)
          next.set("tab", value)
          router.replace(`${pathname}?${next.toString()}`, { scroll: false })
        }}
      >
        <aside className="border-border flex w-full shrink-0 flex-col gap-3 border-b pb-3 md:w-52 md:border-r md:border-b-0 md:pr-5">
          <TabsList
            className="h-auto w-full items-stretch justify-start gap-1 overflow-x-auto bg-transparent p-1 md:flex-col [&_[data-slot=tab-indicator]]:hidden"
            variant="default"
            aria-label="Settings sections"
          >
            {SHELL_SETTINGS_TABS.map((tab) => {
              const Icon = SETTINGS_META[tab].icon
              return (
                <TabsTab
                  className="text-foreground/80 hover:text-foreground data-active:bg-muted data-active:text-foreground min-h-11 min-w-0 flex-1 justify-center gap-2 px-1 text-xs data-active:font-semibold md:w-full md:justify-start md:px-3 md:text-sm"
                  key={tab}
                  value={tab}
                >
                  <Icon className="hidden size-4 shrink-0 sm:block" />
                  {SETTINGS_META[tab].title}
                </TabsTab>
              )
            })}
          </TabsList>
          <p className="text-muted-foreground hidden px-3 text-xs leading-relaxed md:block">
            Changes take effect immediately.
          </p>
        </aside>
        <ScrollArea
          className="min-h-0 min-w-0 flex-1"
          key={activeTab}
          overscrollContain
        >
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-1 py-4 sm:px-4 md:px-8 md:py-0">
            <header className="border-border/80 border-b pb-5">
              <h2 className="text-2xl font-semibold tracking-tight">
                {selected.title}
              </h2>
              <p className="text-muted-foreground mt-1 text-sm">
                {selected.description}
              </p>
            </header>
            <ShellSettingsTabPanels />
          </div>
        </ScrollArea>
      </Tabs>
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
