"use client"

import {
  Field,
  FieldDescription,
  FieldItem,
  FieldLabel,
} from "@workspace/ui/components/field"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@workspace/ui/components/segmented-control"
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

type ThemeChoice = "dark" | "light" | "system"

export function ThemeSettingsAppearancePanel() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const activeTheme: ThemeChoice =
    theme === "light" || theme === "dark" || theme === "system"
      ? theme
      : "system"

  return (
    <div
      className="flex w-full flex-col gap-6"
      data-slot="theme-settings-appearance-panel"
    >
      <Field className="w-full max-w-md">
        <FieldLabel>Theme</FieldLabel>
        <FieldDescription>
          Interface color scheme for the app shell and panels.
        </FieldDescription>
        <FieldItem className="w-full">
          <SegmentedControl className="w-full max-w-sm">
            <SegmentedControlItem
              aria-current={activeTheme === "light" ? "page" : undefined}
              className="min-w-0 flex-1"
              data-checked={activeTheme === "light" ? "" : undefined}
              disabled={!mounted}
              onClick={() => {
                setTheme("light")
              }}
              type="button"
            >
              <SunIcon />
              Light
            </SegmentedControlItem>
            <SegmentedControlItem
              aria-current={activeTheme === "dark" ? "page" : undefined}
              className="min-w-0 flex-1"
              data-checked={activeTheme === "dark" ? "" : undefined}
              disabled={!mounted}
              onClick={() => {
                setTheme("dark")
              }}
              type="button"
            >
              <MoonIcon />
              Dark
            </SegmentedControlItem>
            <SegmentedControlItem
              aria-current={activeTheme === "system" ? "page" : undefined}
              className="min-w-0 flex-1"
              data-checked={activeTheme === "system" ? "" : undefined}
              disabled={!mounted}
              onClick={() => {
                setTheme("system")
              }}
              type="button"
            >
              <MonitorIcon />
              System
            </SegmentedControlItem>
          </SegmentedControl>
        </FieldItem>
      </Field>
    </div>
  )
}
