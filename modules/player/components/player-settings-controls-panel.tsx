"use client"

import {
  InspectorPropertyRow,
  InspectorPropertySeparator,
} from "@modules/_shared/components/inspector-property-row"
import { usePlayerInputDeviceSnapshot } from "@modules/player/hooks/player-use-input-device-snapshot"
import { usePlayerInputPreferences } from "@modules/player/hooks/player-use-input-preferences"
import {
  PLAYER_GAMEPAD_DEAD_ZONE,
  PLAYER_GAMEPAD_JUMP_BUTTONS,
} from "@modules/player/player-input-preferences.constants"
import type {
  PlayerInputPreferencesSection,
  PlayerTouchPadPosition,
  PlayerTouchPadSize,
  PlayerTouchPadVisibilityMode,
} from "@modules/player/player-input-preferences.types"
import type { PlayerAction } from "@modules/player/utils/player-directional-input"
import { playerGamepadInputPeekConnectedPadInfo } from "@modules/player/utils/player-gamepad-input"
import {
  playerInputKeyCaptureBegin,
  playerInputKeyCaptureEnd,
} from "@modules/player/utils/player-input-key-capture"
import {
  playerInputPreferencesPeekLastResetScope,
  playerInputPreferencesReplaceGamepad,
  playerInputPreferencesReplaceKeyboard,
  playerInputPreferencesReplaceTouchPad,
  playerInputPreferencesResetAll,
  playerInputPreferencesResetSection,
  playerInputPreferencesSubscribe,
} from "@modules/player/utils/player-input-preferences"
import { playerKeyboardBindingsNormalize } from "@modules/player/utils/player-keyboard-bindings"
import { Button } from "@workspace/ui/components/button"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@workspace/ui/components/field"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Slider } from "@workspace/ui/components/slider"
import { Switch } from "@workspace/ui/components/switch"
import { useEffect, useState } from "react"

const DIRECTIONS: PlayerAction[] = ["up", "down", "left", "right", "jump"]

const ACTIVE_DEVICE_LABEL = {
  gamepad: "Gamepad",
  keyboard: "Keyboard",
  touch: "Touch",
} as const

function formatKeyCode(code: string | null): string {
  if (!code) {
    return "Unbound"
  }

  if (code.startsWith("Key")) {
    return code.slice(3)
  }

  if (code.startsWith("Arrow")) {
    return code.slice(5)
  }

  return code
}

function PlayerSettingsKeyBindingRow({
  label,
  onAssign,
  primary,
  secondary,
}: Readonly<{
  label: string
  onAssign: (slot: "primary" | "secondary", code: string) => void
  primary: string | null
  secondary: string | null
}>) {
  const [capturingSlot, setCapturingSlot] = useState<
    "primary" | "secondary" | null
  >(null)

  useEffect(() => {
    if (!capturingSlot) {
      return
    }

    playerInputKeyCaptureBegin()

    function onKeyDown(event: KeyboardEvent) {
      const slot = capturingSlot
      if (!slot) {
        return
      }

      event.preventDefault()
      event.stopPropagation()
      onAssign(slot, event.code)
      setCapturingSlot(null)
      playerInputKeyCaptureEnd()
    }

    window.addEventListener("keydown", onKeyDown, true)
    return () => {
      window.removeEventListener("keydown", onKeyDown, true)
      playerInputKeyCaptureEnd()
    }
  }, [capturingSlot, onAssign])

  return (
    <div className="grid grid-cols-[4.5rem_1fr_1fr] items-center gap-2 text-xs">
      <span className="text-muted-foreground capitalize">{label}</span>
      <Button
        onClick={() => {
          setCapturingSlot("primary")
        }}
        size="sm"
        type="button"
        variant={capturingSlot === "primary" ? "default" : "outline"}
      >
        {capturingSlot === "primary" ? "Press a key…" : formatKeyCode(primary)}
      </Button>
      <Button
        onClick={() => {
          setCapturingSlot("secondary")
        }}
        size="sm"
        type="button"
        variant={capturingSlot === "secondary" ? "default" : "outline"}
      >
        {capturingSlot === "secondary"
          ? "Press a key…"
          : formatKeyCode(secondary)}
      </Button>
    </div>
  )
}

function resetScopeMessage(
  scope: PlayerInputPreferencesSection | "all" | null
): string | null {
  switch (scope) {
    case "all":
      return "All control preferences were reset to defaults."
    case "gamepad":
      return "Gamepad preferences were reset."
    case "keyboard":
      return "Keyboard bindings were reset."
    case "touchPad":
      return "Touch pad preferences were reset."
    default:
      return null
  }
}

export function PlayerSettingsControlsPanel() {
  const preferences = usePlayerInputPreferences()
  const device = usePlayerInputDeviceSnapshot()
  const connectedPad = playerGamepadInputPeekConnectedPadInfo()
  const [resetNotice, setResetNotice] = useState<string | null>(null)

  useEffect(() => {
    return playerInputPreferencesSubscribe(() => {
      const message = resetScopeMessage(
        playerInputPreferencesPeekLastResetScope()
      )
      if (message) {
        setResetNotice(message)
      }
    })
  }, [])

  function assignKeyboard(
    direction: PlayerAction,
    slot: "primary" | "secondary",
    code: string
  ) {
    const next = playerKeyboardBindingsNormalize({
      ...preferences.keyboard,
      [direction]: {
        ...preferences.keyboard[direction],
        [slot]: code,
      },
    })
    if (!playerInputPreferencesReplaceKeyboard(next)) {
      setResetNotice("That key is reserved or already assigned.")
    } else setResetNotice(null)
  }

  return (
    <div
      className="flex w-full max-w-lg flex-col gap-6"
      data-slot="player-settings-controls-panel"
    >
      {resetNotice ? (
        <output className="text-muted-foreground text-sm">{resetNotice}</output>
      ) : null}

      <Field className="w-full">
        <FieldLabel>Active input</FieldLabel>
        <FieldDescription>
          Updates when you move using keyboard, touch, or a controller.
        </FieldDescription>
        <InspectorPropertyRow
          label="Device"
          value={
            device.active ? ACTIVE_DEVICE_LABEL[device.active] : "None yet"
          }
        />
        <InspectorPropertyRow
          label="Controllers"
          value={String(device.availability.gamepadConnectedCount)}
        />
      </Field>

      <InspectorPropertySeparator />

      <Field className="w-full gap-3">
        <div className="flex items-center justify-between gap-2">
          <FieldLabel>Keyboard</FieldLabel>
          <Button
            onClick={() => {
              playerInputPreferencesResetSection("keyboard")
            }}
            size="sm"
            type="button"
            variant="ghost"
          >
            Reset section
          </Button>
        </div>
        <FieldDescription>
          Primary and secondary bindings per action. Reserved keys cannot be
          assigned.
        </FieldDescription>
        <div className="flex flex-col gap-1.5">
          <KeyboardBindingHeaderRow />
          {DIRECTIONS.map((direction) => (
            <PlayerSettingsKeyBindingRow
              key={direction}
              label={direction}
              onAssign={(slot, code) => {
                assignKeyboard(direction, slot, code)
              }}
              primary={preferences.keyboard[direction].primary}
              secondary={preferences.keyboard[direction].secondary}
            />
          ))}
        </div>
      </Field>

      <InspectorPropertySeparator />

      <Field className="w-full gap-3">
        <div className="flex items-center justify-between gap-2">
          <FieldLabel>On-screen controller</FieldLabel>
          <Button
            onClick={() => {
              playerInputPreferencesResetSection("touchPad")
            }}
            size="sm"
            type="button"
            variant="ghost"
          >
            Reset section
          </Button>
        </div>
        <FieldDescription>
          Direction pad and jump button over the game view (touch or mouse).
        </FieldDescription>
        <div className="flex items-center justify-between gap-3 text-sm">
          <span>Show on-screen controller</span>
          <Switch
            checked={preferences.touchPad.visibility !== "hidden"}
            onCheckedChange={(checked) => {
              const { visibility } = preferences.touchPad
              playerInputPreferencesReplaceTouchPad({
                ...preferences.touchPad,
                visibility: checked
                  ? visibility === "hidden"
                    ? "always"
                    : visibility
                  : "hidden",
              })
            }}
          />
        </div>
        {preferences.touchPad.visibility !== "hidden" ? (
          <Select
            onValueChange={(value) => {
              playerInputPreferencesReplaceTouchPad({
                ...preferences.touchPad,
                visibility: value as PlayerTouchPadVisibilityMode,
              })
            }}
            value={preferences.touchPad.visibility}
          >
            <SelectTrigger>
              <SelectValue placeholder="When to show" />
            </SelectTrigger>
            <SelectPopup>
              <SelectItem value="auto">
                Automatic (device and viewport)
              </SelectItem>
              <SelectItem value="always">Always visible</SelectItem>
            </SelectPopup>
          </Select>
        ) : null}
        {preferences.touchPad.visibility !== "hidden" ? (
          <>
            <Select
              onValueChange={(value) => {
                playerInputPreferencesReplaceTouchPad({
                  ...preferences.touchPad,
                  size: value as PlayerTouchPadSize,
                })
              }}
              value={preferences.touchPad.size}
            >
              <SelectTrigger>
                <SelectValue placeholder="Size" />
              </SelectTrigger>
              <SelectPopup>
                <SelectItem value="small">Small</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="large">Large</SelectItem>
              </SelectPopup>
            </Select>
            <Select
              onValueChange={(value) => {
                playerInputPreferencesReplaceTouchPad({
                  ...preferences.touchPad,
                  position: value as PlayerTouchPadPosition,
                })
              }}
              value={preferences.touchPad.position}
            >
              <SelectTrigger>
                <SelectValue placeholder="Position" />
              </SelectTrigger>
              <SelectPopup>
                <SelectItem value="right">Bottom right</SelectItem>
                <SelectItem value="left">Bottom left</SelectItem>
              </SelectPopup>
            </Select>
          </>
        ) : null}
      </Field>

      <InspectorPropertySeparator />

      <Field className="w-full gap-3">
        <div className="flex items-center justify-between gap-2">
          <FieldLabel>Gamepad</FieldLabel>
          <Button
            onClick={() => {
              playerInputPreferencesResetSection("gamepad")
            }}
            size="sm"
            type="button"
            variant="ghost"
          >
            Reset section
          </Button>
        </div>
        <div className="flex items-center justify-between gap-3 text-sm">
          <span>Use D-pad</span>
          <Switch
            checked={preferences.gamepad.useDpad}
            onCheckedChange={(checked) => {
              playerInputPreferencesReplaceGamepad({
                ...preferences.gamepad,
                useDpad: checked,
              })
            }}
          />
        </div>
        <div className="flex items-center justify-between gap-3 text-sm">
          <span>Use left stick</span>
          <Switch
            checked={preferences.gamepad.useLeftStick}
            onCheckedChange={(checked) => {
              playerInputPreferencesReplaceGamepad({
                ...preferences.gamepad,
                useLeftStick: checked,
              })
            }}
          />
        </div>
        <FieldLabel>Jump button</FieldLabel>
        <Select
          value={String(preferences.gamepad.jumpButton)}
          onValueChange={(value) => {
            if (value !== null)
              playerInputPreferencesReplaceGamepad({
                ...preferences.gamepad,
                jumpButton: Number(value),
              })
          }}
        >
          <SelectTrigger aria-label="Jump button">
            <SelectValue>
              {PLAYER_GAMEPAD_JUMP_BUTTONS[preferences.gamepad.jumpButton]}
            </SelectValue>
          </SelectTrigger>
          <SelectPopup>
            {PLAYER_GAMEPAD_JUMP_BUTTONS.map((label, index) => (
              <SelectItem key={label} value={String(index)}>
                {label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
        <FieldLabel>Stick dead zone</FieldLabel>
        <Slider
          max={PLAYER_GAMEPAD_DEAD_ZONE.max}
          min={PLAYER_GAMEPAD_DEAD_ZONE.min}
          onValueChange={(values) => {
            const next = Array.isArray(values) ? values[0] : values
            if (typeof next === "number") {
              playerInputPreferencesReplaceGamepad({
                ...preferences.gamepad,
                deadZone: next,
              })
            }
          }}
          step={0.05}
          value={[preferences.gamepad.deadZone]}
        />
        {connectedPad ? (
          <>
            <InspectorPropertyRow label="Active pad" value={connectedPad.id} />
            <InspectorPropertyRow
              label="Mapping"
              value={connectedPad.mapping}
            />
          </>
        ) : (
          <p className="text-muted-foreground text-sm">
            No controller connected.
          </p>
        )}
      </Field>

      <Button
        onClick={() => {
          playerInputPreferencesResetAll()
        }}
        type="button"
        variant="outline"
      >
        Reset all controls
      </Button>
    </div>
  )
}

function KeyboardBindingHeaderRow() {
  return (
    <div className="text-muted-foreground grid grid-cols-[4.5rem_1fr_1fr] gap-2 text-xs">
      <span />
      <span>Primary</span>
      <span>Secondary</span>
    </div>
  )
}
