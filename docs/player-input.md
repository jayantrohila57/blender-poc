# Player directional input

Device-neutral cardinal stepping for cube rolls. Keyboard, touch, and gamepad adapters all call the same facade exports from `@modules/player`.

## Public API (`@modules/player`)

| Symbol | Role |
| ------ | ---- |
| `PlayerInputDirection` | `"up" \| "down" \| "left" \| "right"` (isometric rook steps, not screen vectors) |
| `PlayerDirectionalInputSource` | `"keyboard" \| "touch" \| "gamepad"` — tags pending intent for source-aware `clear` |
| `playerDirectionalInputSubmit` | Queue at most one pending roll; **latest direction wins** |
| `playerDirectionalInputTryConsumeWhenReady` | Movement loop drains pending when idle + physics ready |
| `playerDirectionalInputClear` | Cancel pending (all sources, or one source when passed) |
| `playerDirectionalInputHasPending` / `PeekPending` / `PeekPendingSource` | Introspection for tests and adapters |
| `playerCreateDirectionalInputPending` | Factory for isolated unit tests (production uses a single module singleton) |
| `playerIsGameplayInputBlocked` | DOM target gate (keyboard events) |
| `playerIsGameplayInputBlockedFromDocument` | Document gate (touch/gamepad without an event target) |
| `playerIsGameplayOverlayActive` | Settings / modal mounted (`[data-slot="dialog-popup"]`) |

### Keyboard adapter

| Symbol | Role |
| ------ | ---- |
| `playerKeyboardInputHandleKeyDown` / `HandleKeyUp` | Map `KeyboardEvent.code` → `PlayerInputDirection` |
| `playerKeyboardInputClear` | Full `playerDirectionalInputClear()` (focus loss) |
| `usePlayerKeyboardInputListeners` | Window `keydown` / `keyup`, blur, visibility, unmount cleanup |

### Touch adapter

| Symbol | Role |
| ------ | ---- |
| `playerTouchInputHandlePointerDown` / `Up` / `Cancel` | Pointer Events → `submit(..., "touch")` |
| `playerTouchInputClear` | Touch-only clear + pointer registry reset |
| `usePlayerTouchInputListeners` | Window blur, tab hidden, canvas root blur, unmount |
| `PlayerTouchDirectionalPad` | On-screen 4-way pad (`max-xl` viewports, safe-area insets) |
| `PLAYER_TOUCH_*` | Labels, test ids, layout tokens |

### Gamepad adapter

| Symbol | Role |
| ------ | ---- |
| `PLAYER_GAMEPAD_STANDARD` | W3C **standard** mapping indices (left stick axes 0–1, d-pad buttons 12–15) |
| `PLAYER_GAMEPAD_POLL` | Poll preferences (prefer `mapping === "standard"`) |
| `playerGamepadInputPoll` | Read `navigator.getGamepads()` or test injection hook |
| `playerGamepadInputPollSnapshot` | Apply one logical pad reading (dead zone + hysteresis + edge submit) |
| `playerGamepadInputClear` | Gamepad-only clear (engaged directions, stick latch, pending) |
| `playerGamepadInputHandleDisconnect` | Active pad unplugged |
| `usePlayerGamepadInputListeners` | `requestAnimationFrame` poll, connect/disconnect, blur, visibility, unmount |

Test hooks (Playwright):

- Gamepad: set `window.__PLAYER_GAMEPAD_TEST_SNAPSHOT__` to a `PlayerGamepadSnapshot`; polling uses it instead of live hardware when present.
- Touch: call `window.__PLAYER_TOUCH_E2E_PRESS__(direction)` to run the same pointer down/up handlers as the on-screen pad (production builds do not surface React pointer synthesis to Playwright reliably).

## Data flow

```
Adapter (keyboard / touch / gamepad)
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
| **Press** | One `submit` per keydown (keyboard), pointer down (touch), or gamepad direction **edge** (d-pad button or stick cardinal enter) |
| **Hold** | Keyboard `event.repeat`, duplicate touch pointers, and held gamepad directions do not re-submit until release and re-activation |
| **Release** | Keyup does not clear pending (buffer may still apply when the cube becomes idle) |
| **Latest wins** | Each `submit` replaces the pending direction |
| **Simultaneous** | Competing submits in the same idle window resolve to the last direction |
| **Invalid tile** | `tryConsume` with `canApplyDirection === false` clears pending |
| **Blocking overlays** | `submit` no-ops while blocked; gamepad/touch polling clears engaged directions and gamepad/touch pending while blocked |
| **Keyboard while blocked** | Mapped keydown while blocked clears any buffered direction |

### Gamepad-specific

| Concern | Behaviour |
| ------- | --------- |
| **Analog stick** | Dominant axis → one cardinal; enter/exit thresholds (`stickEnterThreshold` / `stickExitThreshold`) reduce drift and chatter |
| **D-pad** | Standard mapped face buttons; analog `value > 0.5` treated as pressed |
| **Multiple pads** | Prefer first connected **standard**-mapped pad; else sticky `activeGamepadIndex`, else first connected |
| **Non-standard mapping** | Still polled if no standard pad; button indices may be wrong on exotic layouts |
| **Disconnect** | Clears engagement and gamepad pending when the active pad disconnects |

## Gameplay input blocking

Blocked when any of:

1. Event target is a form field (`playerIsFormInputTarget`)
2. Settings/modal overlay is mounted (`data-slot="dialog-popup"`)
3. Focus/target is inside `[role="dialog"]`

Touch and gamepad adapters call `playerIsGameplayInputBlockedFromDocument()` during poll/submit paths. Keyboard uses event target checks in addition.

## Lifecycle cleanup

All three listener hooks mount from `ScenePlayer`:

| Hook | Clears on blur / hidden tab | Unmount |
| ---- | --------------------------- | ------- |
| `usePlayerKeyboardInputListeners` | Full `playerDirectionalInputClear()` | Full clear + remove listeners |
| `usePlayerTouchInputListeners` | `playerTouchInputClear()` (+ canvas root blur) | Touch clear + remove listeners |
| `usePlayerGamepadInputListeners` | `playerGamepadInputClear()` | Gamepad clear + cancel rAF |

Touch `onLostPointerCapture` routes through `playerTouchInputHandlePointerCancel` so drifts off controls do not leave stale touch pending.

Keyboard blur uses full clear. Touch and gamepad use **source-aware** clear so a newer intent from another device is preserved.

## Touch pad UI

Mounted from `ShellSceneInset` over the game canvas (pointer-events only on the pad). Uses `touch-action: none` and `touch-manipulation` on controls to avoid scroll/zoom gestures on the pad without affecting the rest of the shell.

## Testing

- Vitest: `player-directional-input`, `player-keyboard-input`, `player-touch-input`, `player-gamepad-*`, `player-is-gameplay-input-blocked*.test.ts`, `player-movement-stability.test.ts`
- Playwright: `e2e/player-movement.spec.ts`, `e2e/player-touch.spec.ts` (including 390px portrait), `e2e/player-gamepad.spec.ts` (injected snapshots)

See `docs/testing-coverage.md` for coverage scope and local test commands.

## Out of scope (future)

Button remapping, vibration, camera controls, and a controller settings UI are not implemented. Adapters should continue to map hardware → cardinals only and call `playerDirectionalInputSubmit` / source-aware `clear`.