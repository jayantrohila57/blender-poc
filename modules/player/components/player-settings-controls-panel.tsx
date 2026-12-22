"use client"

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
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import {
  SettingsRow,
  SettingsSection,
} from "@workspace/ui/components/settings-section"
import { Slider } from "@workspace/ui/components/slider"
import { Switch } from "@workspace/ui/components/switch"
import {
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@workspace/ui/components/tabs"
import {
  Gamepad2Icon,
  KeyboardIcon,
  RotateCcwIcon,
  SmartphoneIcon,
} from "lucide-react"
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
      if (event.code !== "Escape" && !event.repeat) onAssign(slot, event.code)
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
    <div className="border-border/60 grid min-w-0 grid-cols-[minmax(4rem,1fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-2 border-b py-2 text-sm last:border-b-0">
      <span className="font-medium capitalize">{label}</span>
      <Button
        aria-label={`${label} primary binding`}
        onClick={() => {
          setCapturingSlot("primary")
        }}
        className="min-h-11 truncate"
        size="default"
        type="button"
        variant={capturingSlot === "primary" ? "default" : "outline"}
      >
        {capturingSlot === "primary" ? "Press a key…" : formatKeyCode(primary)}
      </Button>
      <Button
        aria-label={`${label} secondary binding`}
        onClick={() => {
          setCapturingSlot("secondary")
        }}
        className="min-h-11 truncate"
        size="default"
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

  useEffect(() => {
    if (!resetNotice) return
    const timer = window.setTimeout(() => setResetNotice(null), 3500)
    return () => window.clearTimeout(timer)
  }, [resetNotice])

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

  const touchSizeLabels = {
    small: "Small",
    medium: "Medium",
    large: "Large",
  } as const
  const touchPositionLabels = {
    left: "Bottom left",
    right: "Bottom right",
  } as const
  const visibilityLabels = {
    auto: "Automatic",
    always: "Always visible",
    hidden: "Hidden",
  } as const

  function resetSection(section: PlayerInputPreferencesSection, label: string) {
    return (
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => playerInputPreferencesResetSection(section)}
        aria-label={`Reset ${label}`}
        className="min-h-10"
      >
        <RotateCcwIcon className="size-3.5" /> Reset
      </Button>
    )
  }

  return (
    <div
      className="flex min-w-0 flex-col gap-4"
      data-slot="player-settings-controls-panel"
    >
      <div className="bg-muted/30 flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3">
        <div>
          <p className="text-muted-foreground text-xs">Active input</p>
          <p className="mt-1 text-sm font-medium">
            {device.active
              ? ACTIVE_DEVICE_LABEL[device.active]
              : "No input yet"}
          </p>
        </div>
        <p className="text-muted-foreground flex items-center gap-2 text-xs">
          <span
            className={`size-2 rounded-full ${device.availability.gamepadConnectedCount ? "bg-emerald-500" : "bg-muted-foreground/50"}`}
          />
          {device.availability.gamepadConnectedCount > 0
            ? `${device.availability.gamepadConnectedCount} connected`
            : "No controller connected"}
        </p>
      </div>
      {resetNotice && (
        <output className="text-muted-foreground text-xs">{resetNotice}</output>
      )}
      <Tabs defaultValue="keyboard" className="min-w-0 gap-4">
        <TabsList
          className="w-full max-w-md justify-start [&_[data-slot=tab-indicator]]:hidden"
          aria-label="Input device settings"
        >
          <TabsTab
            value="keyboard"
            className="text-foreground/80 data-active:bg-background data-active:text-foreground min-h-11 gap-2 px-2"
          >
            <KeyboardIcon className="size-4" /> Keyboard
          </TabsTab>
          <TabsTab
            value="touch"
            className="text-foreground/80 data-active:bg-background data-active:text-foreground min-h-11 gap-2 px-2"
          >
            <SmartphoneIcon className="size-4" /> Touch
          </TabsTab>
          <TabsTab
            value="gamepad"
            className="text-foreground/80 data-active:bg-background data-active:text-foreground min-h-11 gap-2 px-2"
          >
            <Gamepad2Icon className="size-4" /> Gamepad
          </TabsTab>
        </TabsList>
        <TabsPanel value="keyboard" className="min-w-0">
          <SettingsSection
            title="Keyboard bindings"
            description="Choose a primary and alternate key for each action. Select a binding, then press the new key. Escape cancels."
            action={resetSection("keyboard", "keyboard bindings")}
          >
            <div className="min-w-0 rounded-lg border px-3 sm:px-4">
              <div className="text-muted-foreground grid grid-cols-[minmax(4rem,1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-2 border-b py-3 text-xs">
                <span>Action</span>
                <span className="text-center">Primary</span>
                <span className="text-center">Alternate</span>
              </div>
              {DIRECTIONS.map((direction) => (
                <PlayerSettingsKeyBindingRow
                  key={direction}
                  label={direction}
                  onAssign={(slot, code) =>
                    assignKeyboard(direction, slot, code)
                  }
                  primary={preferences.keyboard[direction].primary}
                  secondary={preferences.keyboard[direction].secondary}
                />
              ))}
            </div>
            <p className="text-muted-foreground text-xs">
              Reserved and already assigned keys are not available.
            </p>
          </SettingsSection>
        </TabsPanel>
        <TabsPanel value="touch" className="min-w-0">
          <SettingsSection
            title="On-screen controls"
            description="Choose how the directional pad appears when using touch or mouse."
            action={resetSection("touchPad", "touch controls")}
          >
            <div className="flex flex-col">
              <SettingsRow
                label="Visibility"
                description="Automatic uses your current device and viewport."
              >
                <Select
                  value={preferences.touchPad.visibility}
                  onValueChange={(value) => {
                    if (value)
                      playerInputPreferencesReplaceTouchPad({
                        ...preferences.touchPad,
                        visibility: value as PlayerTouchPadVisibilityMode,
                      })
                  }}
                >
                  <SelectTrigger
                    aria-label="Touch control visibility"
                    className="min-h-11 w-full sm:w-44"
                  >
                    <SelectValue>
                      {visibilityLabels[preferences.touchPad.visibility]}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectPopup>
                    {Object.entries(visibilityLabels).map(([id, label]) => (
                      <SelectItem key={id} value={id}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
              </SettingsRow>
              <SettingsRow
                label="Button size"
                description="Increase or decrease the on-screen targets."
              >
                <Select
                  disabled={preferences.touchPad.visibility === "hidden"}
                  value={preferences.touchPad.size}
                  onValueChange={(value) => {
                    if (value)
                      playerInputPreferencesReplaceTouchPad({
                        ...preferences.touchPad,
                        size: value as PlayerTouchPadSize,
                      })
                  }}
                >
                  <SelectTrigger
                    aria-label="Touch button size"
                    className="min-h-11 w-full sm:w-44"
                  >
                    <SelectValue>
                      {touchSizeLabels[preferences.touchPad.size]}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectPopup>
                    {Object.entries(touchSizeLabels).map(([id, label]) => (
                      <SelectItem key={id} value={id}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
              </SettingsRow>
              <SettingsRow
                label="Position"
                description="Place the movement pad where it is easiest to reach."
              >
                <Select
                  disabled={preferences.touchPad.visibility === "hidden"}
                  value={preferences.touchPad.position}
                  onValueChange={(value) => {
                    if (value)
                      playerInputPreferencesReplaceTouchPad({
                        ...preferences.touchPad,
                        position: value as PlayerTouchPadPosition,
                      })
                  }}
                >
                  <SelectTrigger
                    aria-label="Touch control position"
                    className="min-h-11 w-full sm:w-44"
                  >
                    <SelectValue>
                      {touchPositionLabels[preferences.touchPad.position]}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectPopup>
                    {Object.entries(touchPositionLabels).map(([id, label]) => (
                      <SelectItem key={id} value={id}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
              </SettingsRow>
            </div>
            <div
              aria-hidden="true"
              className="relative flex h-36 items-end justify-between overflow-hidden rounded-lg bg-[#18201a] p-4 text-[#d7ded1]"
            >
              <span
                className={`absolute bottom-5 ${preferences.touchPad.position === "right" ? "left-5" : "right-5"} grid size-10 place-items-center rounded-full border border-white/20 bg-white/10 text-xs`}
              >
                Jump
              </span>
              <span
                className={`absolute bottom-4 ${preferences.touchPad.position === "right" ? "right-4" : "left-4"} grid grid-cols-3 grid-rows-3 gap-1 ${preferences.touchPad.visibility === "hidden" ? "opacity-30" : ""}`}
              >
                {[
                  ["nw", ""],
                  ["north", "↑"],
                  ["ne", ""],
                  ["west", "←"],
                  ["center", ""],
                  ["east", "→"],
                  ["sw", ""],
                  ["south", "↓"],
                  ["se", ""],
                ].map(([id, glyph]) => (
                  <span
                    key={id}
                    className={`grid place-items-center text-xs ${preferences.touchPad.size === "small" ? "size-5" : preferences.touchPad.size === "large" ? "size-8" : "size-6"} ${glyph ? "rounded border border-white/20 bg-white/10" : ""}`}
                  >
                    {glyph}
                  </span>
                ))}
              </span>
              <span className="absolute top-3 left-3 text-xs text-white/60">
                Controller preview
              </span>
            </div>
          </SettingsSection>
        </TabsPanel>
        <TabsPanel value="gamepad" className="min-w-0">
          <SettingsSection
            title="Controller bindings"
            description="Configure movement inputs and stick sensitivity for a connected gamepad."
            action={resetSection("gamepad", "gamepad controls")}
          >
            <div className="flex flex-col">
              <SettingsRow
                className="flex-row items-center justify-between"
                label="Directional pad"
                description="Use the controller's D-pad for movement."
              >
                <Switch
                  aria-label="Use D-pad"
                  checked={preferences.gamepad.useDpad}
                  onCheckedChange={(checked) =>
                    playerInputPreferencesReplaceGamepad({
                      ...preferences.gamepad,
                      useDpad: checked,
                    })
                  }
                />
              </SettingsRow>
              <SettingsRow
                className="flex-row items-center justify-between"
                label="Left stick"
                description="Use the left analog stick for directional movement."
              >
                <Switch
                  aria-label="Use left stick"
                  checked={preferences.gamepad.useLeftStick}
                  onCheckedChange={(checked) =>
                    playerInputPreferencesReplaceGamepad({
                      ...preferences.gamepad,
                      useLeftStick: checked,
                    })
                  }
                />
              </SettingsRow>
              <SettingsRow
                label="Jump button"
                description="Select the mapped action button."
              >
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
                  <SelectTrigger
                    aria-label="Jump button"
                    className="min-h-11 w-full sm:w-44"
                  >
                    <SelectValue>
                      {
                        PLAYER_GAMEPAD_JUMP_BUTTONS[
                          preferences.gamepad.jumpButton
                        ]
                      }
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
              </SettingsRow>
            </div>
            <div className="flex flex-col gap-3 rounded-lg border p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">Stick dead zone</p>
                <span className="bg-muted rounded px-2 py-1 text-xs tabular-nums">
                  {Math.round(preferences.gamepad.deadZone * 100)}%
                </span>
              </div>
              <p className="text-muted-foreground text-xs">
                Ignore small stick movements to avoid drift.
              </p>
              <Slider
                className="w-full"
                getAriaLabel={() => "Stick dead zone"}
                max={PLAYER_GAMEPAD_DEAD_ZONE.max}
                min={PLAYER_GAMEPAD_DEAD_ZONE.min}
                step={0.05}
                value={[preferences.gamepad.deadZone]}
                onValueChange={(values) => {
                  const next = Array.isArray(values) ? values[0] : values
                  if (typeof next === "number")
                    playerInputPreferencesReplaceGamepad({
                      ...preferences.gamepad,
                      deadZone: next,
                    })
                }}
              />
            </div>
            <p className="text-muted-foreground text-xs">
              {connectedPad
                ? `Connected: ${connectedPad.id}`
                : "Connect a controller and press any button to activate it."}
            </p>
          </SettingsSection>
        </TabsPanel>
      </Tabs>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <span className="text-muted-foreground text-xs">
          Control changes are saved on this device.
        </span>
        <Button
          type="button"
          variant="outline"
          onClick={() => playerInputPreferencesResetAll()}
        >
          <RotateCcwIcon className="size-4" /> Reset all controls
        </Button>
      </div>
    </div>
  )
}
