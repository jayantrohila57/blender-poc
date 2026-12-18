# Player directional input

Device-neutral cardinal stepping for cube rolls. Keyboard is one adapter; touch and gamepad should call the same facade exports from `@modules/player`.

## Public API (`@modules/player`)

| Symbol | Role |
| ------ | ---- |
| `PlayerInputDirection` | `"up" \| "down" \| "left" \| "right"` (isometric rook steps, not screen vectors) |
| `playerDirectionalInputSubmit` | Queue at most one pending roll; **latest direction wins** |
| `playerDirectionalInputTryConsumeWhenReady` | Movement loop drains pending when idle + physics ready |
| `playerDirectionalInputClear` | Cancel pending (focus loss, adapter teardown, explicit cancel) |
| `playerDirectionalInputHasPending` / `PeekPending` | Introspection for tests and adapters |
| `playerCreateDirectionalInputPending` | Factory for isolated unit tests (production uses a single module singleton) |
| `playerIsGameplayInputBlocked` | DOM target gate (keyboard events) |
| `playerIsGameplayInputBlockedFromDocument` | Document gate (touch/gamepad without an event target) |
| `playerIsGameplayOverlayActive` | Settings / modal mounted (`[data-slot="dialog-popup"]`) |

Keyboard-specific (adapter only):

| Symbol | Role |
| ------ | ---- |
| `playerKeyboardInputHandleKeyDown` / `HandleKeyUp` | Map `KeyboardEvent.code` → `PlayerInputDirection` |
| `playerKeyboardInputClear` | Delegates to `playerDirectionalInputClear` |
| `usePlayerKeyboardInputListeners` | Window `keydown` / `keyup`, blur, visibility, unmount cleanup |

## Data flow

```
Adapter (keyboard / future touch / gamepad)
  → playerDirectionalInputSubmit(direction)   [blocked overlays rejected]
  → single pending slot (latest wins)
  → usePlayerCubeRoll (Rapier useBeforePhysicsStep)
      → playerDirectionalInputTryConsumeWhenReady(idle + canRoll)
      → beginRoll(cardinal) → store + kinematic physics
```

Movement, physics tuning, and camera **do not** import keyboard types. Roll execution lives in `player-use-cube-roll.ts` and uses `PlayerInputDirection` + voxel/world bounds only.

## Behaviour contract

| Concern | Behaviour |
| ------- | --------- |
| **Press** | One `submit` per keydown (keyboard); adapters should use discrete submits, not per-frame repeat |
| **Hold** | Keyboard `event.repeat` is ignored; no auto-repeat rolls while held |
| **Release** | Keyup does not clear pending (buffer may still apply when the cube becomes idle) |
| **Latest wins** | Each `submit` replaces the pending direction |
| **Simultaneous** | Competing submits in the same idle window resolve to the last direction |
| **Invalid tile** | `tryConsume` with `canApplyDirection === false` clears pending |
| **Blocking overlays** | `submit` no-ops while blocked; `tryConsume` clears pending while blocked (no deferred roll after closing settings) |
| **Keyboard while blocked** | Mapped keydown while blocked clears any buffered direction |

## Gameplay input blocking

Blocked when any of:

1. Event target is a form field (`playerIsFormInputTarget`)
2. Settings/modal overlay is mounted (`data-slot="dialog-popup"`)
3. Focus/target is inside `[role="dialog"]`

Touch and gamepad adapters must call `playerIsGameplayInputBlockedFromDocument()` before `submit`, or rely on `submit` / `tryConsume` guards (both consult the document).

## Lifecycle cleanup

`usePlayerKeyboardInputListeners` (mounted from `ScenePlayer`):

- Clears pending on `window` blur, tab hidden (`visibilitychange`), canvas root blur
- Removes listeners and clears on unmount

Future adapters should call `playerDirectionalInputClear` when gestures are cancelled or when the adapter unmounts.

## Testing

- Vitest: `modules/player/utils/player-directional-input.test.ts`, `player-keyboard-input.test.ts`, `player-is-gameplay-input-blocked*.test.ts`, `player-movement-stability.test.ts`
- Playwright: `e2e/player-movement.spec.ts` (keyboard roll, rapid latest-wins, settings block, theme independence)

See `docs/testing-coverage.md` for coverage scope and CI commands.

## Adding touch or gamepad

1. Map hardware input to `PlayerInputDirection` (same cardinals as `player-isometric-cardinal-to-tile-delta`).
2. On discrete intent: `playerDirectionalInputSubmit(direction)` if not blocked.
3. On cancel/unmount: `playerDirectionalInputClear()`.
4. Do not call movement or physics APIs directly; consumption remains in `usePlayerCubeRoll`.