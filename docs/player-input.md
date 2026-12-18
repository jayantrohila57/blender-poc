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

| `PlayerDirectionalInputSource` | `"keyboard" \| "touch"` — tags pending intent for source-aware `clear` |
| `playerDirectionalInputPeekPendingSource` | Which adapter queued the current pending roll |

Keyboard adapter:

| Symbol | Role |
| ------ | ---- |
| `playerKeyboardInputHandleKeyDown` / `HandleKeyUp` | Map `KeyboardEvent.code` → `PlayerInputDirection` |
| `playerKeyboardInputClear` | Full `playerDirectionalInputClear()` (focus loss) |
| `usePlayerKeyboardInputListeners` | Window `keydown` / `keyup`, blur, visibility, unmount cleanup |

Touch adapter:

| Symbol | Role |
| ------ | ---- |
| `playerTouchInputHandlePointerDown` / `Up` / `Cancel` | Pointer Events → `submit(..., "touch")` |
| `playerTouchInputClear` | Touch-only clear + pointer registry reset (unmount) |
| `PlayerTouchDirectionalPad` | On-screen 4-way pad (`max-xl` viewports, safe-area insets) |
| `PLAYER_TOUCH_*` | Labels, test ids, layout tokens |

## Data flow

```
Adapter (keyboard / touch / future gamepad)
  → playerDirectionalInputSubmit(direction, source)   [blocked overlays rejected]
  → single pending slot (latest wins)
  → usePlayerCubeRoll (Rapier useBeforePhysicsStep)
      → playerDirectionalInputTryConsumeWhenReady(idle + canRoll)
      → beginRoll(cardinal) → store + kinematic physics
```

Movement, physics tuning, and camera **do not** import keyboard types. Roll execution lives in `player-use-cube-roll.ts` and uses `PlayerInputDirection` + voxel/world bounds only.

## Behaviour contract

| Concern | Behaviour |
| ------- | --------- |
| **Press** | One `submit` per keydown (keyboard) or pointer down (touch); no per-frame repeat |
| **Hold** | Keyboard `event.repeat` and duplicate touch pointer downs are ignored while held |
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

Keyboard blur/unmount calls full `playerDirectionalInputClear()`. Touch `pointercancel` / unmount calls `playerDirectionalInputClear("touch")` so a newer keyboard intent is not dropped.

## Touch pad UI

Mounted from `ShellSceneInset` over the game canvas (pointer-events only on the pad). Uses `touch-action: none` and `touch-manipulation` on controls to avoid scroll/zoom gestures on the pad without affecting the rest of the shell.

## Testing

- Vitest: `player-directional-input`, `player-keyboard-input`, `player-touch-input`, `player-is-gameplay-input-blocked*.test.ts`, `player-movement-stability.test.ts`
- Playwright: `e2e/player-movement.spec.ts`, `e2e/player-touch.spec.ts` (mobile viewport, mixed keyboard/touch)

See `docs/testing-coverage.md` for coverage scope and CI commands.

## Adding gamepad

1. Map hardware input to `PlayerInputDirection` (same cardinals as `player-isometric-cardinal-to-tile-delta`).
2. On discrete intent: `playerDirectionalInputSubmit(direction, "gamepad")` once a `gamepad` source exists in the directional API.
3. On cancel/unmount: source-aware `playerDirectionalInputClear("gamepad")` mirroring touch.
4. Do not call movement or physics APIs directly; consumption remains in `usePlayerCubeRoll`.

Touch is implemented — extend `PlayerDirectionalInputSource` before adding gamepad tagging.