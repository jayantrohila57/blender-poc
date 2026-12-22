"use client"

import { useGameUiPreferences } from "@modules/shell/stores/shell-game-ui-preferences"
import { Button } from "@workspace/ui/components/button"
import {
  SettingsRow,
  SettingsSection,
} from "@workspace/ui/components/settings-section"
import { Switch } from "@workspace/ui/components/switch"
import { RotateCcwIcon } from "lucide-react"

export function ShellSettingsGamePanel() {
  const showResourceHud = useGameUiPreferences((s) => s.showResourceHud)
  const showControlHints = useGameUiPreferences((s) => s.showControlHints)
  const setShowResourceHud = useGameUiPreferences((s) => s.setShowResourceHud)
  const setShowControlHints = useGameUiPreferences((s) => s.setShowControlHints)
  const reset = useGameUiPreferences((s) => s.reset)
  return (
    <div
      data-slot="shell-settings-game-panel"
      className="flex min-w-0 flex-col gap-7"
    >
      <SettingsSection
        title="In-game interface"
        description="Reduce distractions or keep essential information visible."
        action={
          <Button type="button" variant="outline" size="sm" onClick={reset}>
            <RotateCcwIcon className="size-3.5" /> Reset
          </Button>
        }
      >
        <div className="flex flex-col">
          <SettingsRow
            className="flex-row items-center justify-between"
            label="Resource HUD"
            description="Show health, energy and mana during gameplay."
          >
            <Switch
              aria-label="Show resource HUD"
              checked={showResourceHud}
              onCheckedChange={setShowResourceHud}
            />
          </SettingsRow>
          <SettingsRow
            className="flex-row items-center justify-between"
            label="Control hints"
            description="Show the keyboard movement and jump reminder."
          >
            <Switch
              aria-label="Show control hints"
              checked={showControlHints}
              onCheckedChange={setShowControlHints}
            />
          </SettingsRow>
        </div>
        <div
          aria-hidden="true"
          className="relative flex h-44 items-center justify-center overflow-hidden rounded-lg bg-[#151c16]"
        >
          <div className="absolute h-24 w-24 rotate-45 bg-[#64705a]" />
          <div className="relative -mt-2 size-7 rotate-45 border border-[#d4ddcc] bg-[#e7ecdf] shadow-lg" />
          {showResourceHud && (
            <div className="absolute top-3 left-3 flex w-20 flex-col gap-1.5 rounded border border-white/10 bg-[#111913] p-2">
              <div className="h-1 rounded bg-[#b47870]" />
              <div className="h-1 rounded bg-[#c4a56b]" />
              <div className="h-1 rounded bg-[#7f9ba3]" />
            </div>
          )}
          {showControlHints && (
            <span className="absolute bottom-3 rounded bg-[#111913] px-2 py-1 text-[10px] text-[#d3dbc9]">
              WASD to move
            </span>
          )}
        </div>
      </SettingsSection>
      <p className="text-muted-foreground text-xs">
        These presentation options apply for this session. Persistent game
        settings will be added with local IndexedDB saves.
      </p>
    </div>
  )
}
