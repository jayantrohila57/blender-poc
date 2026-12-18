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
| `playerIsGameplayOverlayActive` | Modal overlay mounted (`[data-slot="dialog-popup"]`) |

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
| `playerGamepadInputPoll` | Read `navigator.getGamepads()`; optional e2e snapshot when `PLAYER_INPUT_E2E_ENABLED` |
| `playerGamepadInputPollSnapshot` | Apply one logical pad reading (dead zone + hysteresis + edge submit) |
| `playerGamepadInputRequireHardwareQuiescence` | Ignore held directions until hardware releases (focus/block/pad switch) |
| `playerGamepadInputClear` | Gamepad-only clear (engaged directions, stick latch, pending) |
| `playerGamepadInputHandleDisconnect` | Active pad unplugged |
| `usePlayerGamepadInputListeners` | `requestAnimationFrame` poll, connect/disconnect, blur/focus, visibility, unmount |

### Input device management (Phase 04)

| Symbol | Role |
| ------ | ---- |
| `playerInputDeviceGetSnapshot` / `PeekActive` / `PeekAvailability` | Active input method vs hardware availability (no React store) |
| `playerInputDeviceNoteGameplayInput` | Called from `playerDirectionalInputSubmit` when a source is tagged |
| `playerInputDeviceSyncGamepadConnectionCount` | Updated from gamepad poll (connected count, not active device) |
| `playerTouchPadShouldShow` / `usePlayerTouchPadVisible` | Preferences + capability gating (visibility mode, size, position) |
| `usePlayerInputPreferences` / `PlayerSettingsControlsPanel` | Persisted controls + Settings → Controls UI |

All adapters stay mounted; switching is driven by the last **meaningful** `submit` (latest-input-wins unchanged).

**E2E hooks** (disabled in production — require `NEXT_PUBLIC_PLAYER_INPUT_E2E=1` at build time):

- Gamepad: `window.__PLAYER_GAMEPAD_TEST_SNAPSHOT__`
- Touch: `window.__PLAYER_TOUCH_E2E_PRESS__(direction)`

Playwright starts the app with that flag via `playwright.config.ts`.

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
| **Quiescence** | After settings close, tab focus, blur, or active pad index change, held directions do not submit until released |
| **Pad switch** | Changing the polled controller index resets engagement without clearing keyboard/touch pending |

## Gameplay input blocking

Blocked when any of:

1. Event target is a form field (`playerIsFormInputTarget`)
2. A modal overlay is mounted (`data-slot="dialog-popup"]`) — settings live on `/settings`, not in a dialog
3. Focus/target is inside `[role="dialog"]`

Touch and gamepad adapters call `playerIsGameplayInputBlockedFromDocument()` during poll/submit paths. Keyboard uses event target checks in addition.

## Lifecycle cleanup

All three listener hooks mount from `ScenePlayer`:

| Hook | Clears on blur / hidden tab | Unmount |
| ---- | --------------------------- | ------- |
| `usePlayerKeyboardInputListeners` | Full `playerDirectionalInputClear()` | Full clear + remove listeners |
| `usePlayerTouchInputListeners` | `playerTouchInputClear()` (+ canvas root blur) | Touch clear + remove listeners |
| `usePlayerGamepadInputListeners` | `playerGamepadInputClear()`; focus restore → quiescence | Gamepad clear + cancel rAF |

Touch `onLostPointerCapture` routes through `playerTouchInputHandlePointerCancel` so drifts off controls do not leave stale touch pending.

Keyboard blur uses full clear. Touch and gamepad use **source-aware** clear so a newer intent from another device is preserved.

## Touch pad UI

Mounted from `ShellSceneInset` when `usePlayerTouchPadVisible()` is true: user visibility mode (`auto` / `always` / `hidden`), viewport breakpoint, touch/coarse signals (including large touchscreens), size/position preferences. Uses `touch-action: none` on the control grid.

## Testing

- Vitest: `player-input-device`, `player-touch-pad-visibility`, `player-directional-input`, `player-keyboard-input`, `player-touch-input`, `player-gamepad-*`, `player-is-gameplay-input-blocked*.test.ts`
- Playwright (local only): `pnpm run test:e2e` builds and starts `next start` on **port 3001** with `NEXT_PUBLIC_PLAYER_INPUT_E2E=1` (separate from `pnpm dev` on 3000).
- Specs: `e2e/player-input-device.spec.ts`, `e2e/player-movement.spec.ts`, `e2e/player-touch.spec.ts`, `e2e/player-gamepad.spec.ts`

See `docs/testing-coverage.md` for coverage scope and local test commands.

## Input preferences (Phase 05)

Versioned JSON in `localStorage` (`PLAYER_INPUT_PREFERENCES_STORAGE_KEY`). Loaded on `ScenePlayer` mount; changes apply immediately (no reload).

| Area | Settings |
| ---- | -------- |
| Keyboard | Primary + secondary `KeyboardEvent.code` per direction; reserved-key and conflict validation |
| On-screen controller | **Show** toggle; when on, `auto` \| `always`; size; bottom-left / bottom-right |
| Gamepad | D-pad / left stick toggles; stick dead zone; active pad id + mapping (read-only) |

**Settings UI:** Sidebar → **Settings** (`/settings`), tab **Controls** (`PlayerSettingsControlsPanel`). Key binding capture uses `playerInputKeyCapture*` so gameplay handlers do not run while listening.

**Reset:** Per-section reset + “Reset all controls”; `playerInputPreferencesPeekLastResetScope()` drives in-dialog notices.

### Phase 04 hardening (shipped with Phase 05)

- Touch capability synced on pointer / `maxTouchPoints` media changes; large touchscreens show the pad in `auto` when coarse touch is available above the narrow breakpoint.
- Gamepad poll is ignored while the tab is hidden or the window lacks focus.
- `playerInputDeviceGetSnapshot` returns defensive copies; preferences snapshots are cloned on read.
- Production builds omit E2E injection hooks unless `NEXT_PUBLIC_PLAYER_INPUT_E2E=1`.
- Playwright `forbidOnly: true` for local e2e runs.

## Out of scope (future)

Vibration, camera controls, and per-game action remapping beyond rook cardinals remain future work.

## Input system readiness (Phase 06)

| Check | Simulated (automated) | Physical device |
| ----- | --------------------- | --------------- |
| Keyboard / touch / gamepad adapters | Vitest + Playwright on port **3001** E2E build | Manual: USB gamepad, touchscreen, keyboard on dev (`pnpm dev`, port 3000) |
| Controls settings + persistence | Vitest `player-input-preferences*` | Manual: Settings → Controls, reload page |
| Viewports | `e2e/player-viewports.spec.ts` (390 / 834 / 1280) | Manual resize or device lab |
| `useSyncExternalStore` snapshots | Stable cached snapshots in `player-input-preferences` / `player-input-device` | N/A |

**Local commands:** `pnpm run validate`, `pnpm run test:e2e` (does not use port 3000; stop conflicting `next start` on 3001 if a prior e2e run hung).

**Background gamepad:** polling pauses when `document.visibilityState === "hidden"`; `window` `blur` still clears via listeners (not `document.hasFocus()` — unreliable in headless automation).