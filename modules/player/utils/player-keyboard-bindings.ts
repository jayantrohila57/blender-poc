import {
  PLAYER_KEYBOARD_DEFAULT_BINDINGS,
  PLAYER_KEYBOARD_RESERVED_KEY_CODES,
} from "@modules/player/player-input-preferences.constants"
import type {
  PlayerKeyboardBindings,
  PlayerKeyboardDirectionBindings,
} from "@modules/player/player-input-preferences.types"
import type { PlayerAction } from "@modules/player/utils/player-directional-input"

const DIRECTIONS: PlayerAction[] = ["up", "down", "left", "right", "jump"]

export function playerKeyboardBindingsDefault(): PlayerKeyboardBindings {
  return PLAYER_KEYBOARD_DEFAULT_BINDINGS
}

export function playerKeyboardBindingsIsReservedKeyCode(code: string): boolean {
  return (PLAYER_KEYBOARD_RESERVED_KEY_CODES as readonly string[]).includes(
    code
  )
}

function normalizeSlot(code: string | null | undefined): string | null {
  if (!code || code.trim() === "") {
    return null
  }

  return code
}

export function playerKeyboardBindingsNormalize(
  bindings: PlayerKeyboardBindings
): PlayerKeyboardBindings {
  const next = {} as Record<PlayerAction, PlayerKeyboardDirectionBindings>

  for (const direction of DIRECTIONS) {
    const slot =
      direction === "jump"
        ? (bindings.jump ?? playerLegacyJumpBinding(bindings))
        : bindings[direction]
    next[direction] = {
      primary: normalizeSlot(slot.primary),
      secondary: normalizeSlot(slot.secondary),
    }
  }

  return next
}

// Version 1 documents can already bind Space to a direction.
function playerLegacyJumpBinding(bindings: PlayerKeyboardBindings) {
  const used = Object.values(bindings).flatMap((slot) => [
    slot.primary,
    slot.secondary,
  ])
  return {
    primary:
      [
        "Space",
        "KeyJ",
        "KeyK",
        "KeyU",
        "KeyI",
        "KeyO",
        "KeyP",
        "KeyL",
        "KeyM",
      ].find((code) => !used.includes(code)) ?? null,
    secondary: null,
  }
}

export type PlayerKeyboardBindingConflict = Readonly<{
  code: string
  directions: PlayerAction[]
}>

export function playerKeyboardBindingsFindConflicts(
  bindings: PlayerKeyboardBindings
): PlayerKeyboardBindingConflict[] {
  const byCode = new Map<string, PlayerAction[]>()

  for (const direction of DIRECTIONS) {
    const { primary, secondary } = bindings[direction]
    for (const code of [primary, secondary]) {
      if (!code) {
        continue
      }

      const list = byCode.get(code) ?? []
      list.push(direction)
      byCode.set(code, list)
    }
  }

  const conflicts: PlayerKeyboardBindingConflict[] = []
  for (const [code, directions] of byCode) {
    if (directions.length > 1) {
      conflicts.push({ code, directions })
    }
  }

  return conflicts
}

export type PlayerKeyboardBindingValidationIssue =
  | Readonly<{ kind: "conflict"; conflict: PlayerKeyboardBindingConflict }>
  | Readonly<{ kind: "duplicate-slot"; direction: PlayerAction }>
  | Readonly<{
      kind: "reserved"
      code: string
      direction: PlayerAction
    }>

export function playerKeyboardBindingsValidate(
  bindings: PlayerKeyboardBindings
): PlayerKeyboardBindingValidationIssue[] {
  const normalized = playerKeyboardBindingsNormalize(bindings)
  const issues: PlayerKeyboardBindingValidationIssue[] = []

  for (const direction of DIRECTIONS) {
    const { primary, secondary } = normalized[direction]
    if (primary && secondary && primary === secondary) {
      issues.push({ direction, kind: "duplicate-slot" })
    }

    for (const code of [primary, secondary]) {
      if (!code) {
        continue
      }

      if (playerKeyboardBindingsIsReservedKeyCode(code)) {
        issues.push({ code, direction, kind: "reserved" })
      }
    }
  }

  for (const conflict of playerKeyboardBindingsFindConflicts(normalized)) {
    issues.push({ conflict, kind: "conflict" })
  }

  return issues
}

export function playerKeyboardBindingsDirectionForCode(
  code: string,
  bindings: PlayerKeyboardBindings
): PlayerAction | null {
  for (const direction of DIRECTIONS) {
    const { primary, secondary } = bindings[direction]
    if (code === primary || code === secondary) {
      return direction
    }
  }

  return null
}
