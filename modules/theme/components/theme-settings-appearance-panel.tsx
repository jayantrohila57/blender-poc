"use client"

import { SettingsSection } from "@workspace/ui/components/settings-section"
import { cn } from "@workspace/ui/lib/utils"
import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

const THEMES = [
  {
    id: "light",
    label: "Light",
    description: "Bright and clear",
    Icon: SunIcon,
  },
  { id: "dark", label: "Dark", description: "Quiet and dim", Icon: MoonIcon },
  {
    id: "system",
    label: "System",
    description: "Follow your device",
    Icon: MonitorIcon,
  },
] as const

export function ThemeSettingsAppearancePanel() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const active = THEMES.some((item) => item.id === theme) ? theme : "system"
  return (
    <div
      data-slot="theme-settings-appearance-panel"
      className="flex min-w-0 flex-col gap-7"
    >
      <SettingsSection
        title="Interface theme"
        description="Choose the appearance of menus and settings. This does not change the world's lighting."
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {THEMES.map(({ id, label, description, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={active === id}
              disabled={!mounted}
              onClick={() => setTheme(id)}
              className={cn(
                "focus-visible:ring-ring relative flex min-w-0 flex-col gap-3 rounded-lg border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none",
                active === id
                  ? "border-foreground/60 bg-muted/40"
                  : "border-border hover:bg-muted/40"
              )}
            >
              <div
                aria-hidden="true"
                className={cn(
                  "relative flex h-[4.5rem] w-full overflow-hidden rounded-md border border-black/10",
                  id === "light"
                    ? "bg-[#eaece4]"
                    : id === "dark"
                      ? "bg-[#18201a]"
                      : "bg-linear-to-br from-[#eaece4] from-50% to-[#18201a] to-50%"
                )}
              >
                <div
                  className={cn(
                    "absolute top-3 left-3 flex h-10 w-[40%] flex-col gap-1 rounded border p-1.5",
                    id === "light"
                      ? "border-[#a1a89b] bg-white"
                      : "border-[#64705d] bg-[#253027]"
                  )}
                >
                  <span
                    className={cn(
                      "h-1 w-2/3 rounded",
                      id === "light" ? "bg-[#7c8475]" : "bg-[#d0daca]"
                    )}
                  />
                  <span
                    className={cn(
                      "h-1 w-1/2 rounded",
                      id === "light" ? "bg-[#b8bfb4]" : "bg-[#7c8d78]"
                    )}
                  />
                </div>
                <span className="absolute right-3 bottom-3 size-5 rotate-45 border border-[#8b9a82] bg-[#bac6b2]" />
              </div>
              <div className="flex min-w-0 items-start gap-2">
                <Icon className="mt-0.5 size-4 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{label}</p>
                  <p className="text-muted-foreground text-xs">{description}</p>
                </div>
                {active === id && (
                  <CheckIcon className="ml-auto size-4 shrink-0" aria-hidden />
                )}
              </div>
            </button>
          ))}
        </div>
      </SettingsSection>
      <p className="text-muted-foreground text-xs">
        The game environment keeps its own color palette and lighting.
      </p>
    </div>
  )
}
