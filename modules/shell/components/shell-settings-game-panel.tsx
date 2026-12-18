"use client"

import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@workspace/ui/components/field"

export function ShellSettingsGamePanel() {
  return (
    <div
      className="flex w-full max-w-md flex-col gap-4"
      data-slot="shell-settings-game-panel"
    >
      <Field className="w-full">
        <FieldLabel>Gameplay</FieldLabel>
        <FieldDescription>
          Movement, input, and simulation options will live here.
        </FieldDescription>
      </Field>
      <p className="text-muted-foreground text-sm">
        No game settings yet — use the inspectors for live player and world
        state.
      </p>
    </div>
  )
}
