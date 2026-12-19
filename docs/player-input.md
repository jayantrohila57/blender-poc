# Player input

All adapters use the same press/release API. Tap to roll once, hold to continue. Jump with Space, the on-screen jump button, or the south gamepad face button. Press jump alone to go straight up; combine it with a direction to travel. A new direction during a jump can steer the next tile within the configured air-control window. See [motion and support](./player-gravity-support.md).

## Public API (`@modules/player`)

| Symbol | Role |
| ------ | ---- |
| `PlayerInputDirection` | `"up" \| "down" \| "left" \| "right"` (isometric rook steps, not screen vectors) |
| `PlayerAction` | Cardinal direction or `"jump"` |
| `playerPress` / `playerRelease` | Source and physical control ID distinguish simultaneous keys, pointers and pad controls |
| `PlayerDirectionalInputSource` | `"keyboard" \| "touch" \| "gamepad"` — tags pending intent for source-aware `clear` |
| `playerDirectionalInputSubmit` | Queue at most one pending roll; **latest direction wins** |
| `playerDirectionalInputTryConsumeWhenReady` | Compatibility API for one-shot directional intents |
| `playerDirectionalInputClear` | Cancel held controls and both buffers (all sources, or one source when passed) |
| `playerDirectionalInputHasPending` / `PeekPending` / `PeekPendingSource` | Pending directional intent |
| `playerIsGameplayInputBlocked` | DOM target gate (keyboard events) |
| `playerIsGameplayInputBlockedFromDocument` | Document gate (touch/gamepad without an event target) |
| `playerIsGameplayOverlayActive` | Modal overlay mounted (`[data-slot="dialog-popup"]`) |

### Keyboard adapter

| Symbol | Role |
| ------ | ---- |
| `playerKeyboardInputHandleKeyDown` / `HandleKeyUp` | Map `KeyboardEvent.code` → `PlayerAction` |
| `playerKeyboardInputClear` | Full `playerDirectionalInputClear()` (focus loss) |
| `usePlayerKeyboardInputListeners` | Window `keydown` / `keyup`, blur, visibility, unmount cleanup |

### Touch adapter

| Symbol | Role |
| ------ | ---- |
| `playerTouchInputHandlePointerDown` / `Up` / `Cancel` | Pointer capture → press / release / clear |
| `playerTouchInputClear` | Touch-only clear + pointer registry reset |
| `usePlayerTouchInputListeners` | Window blur, tab hidden, canvas root blur, unmount |
| `PlayerTouchDirectionalPad` | Four-way pad plus opposite-side jump button with safe-area insets |
| `PLAYER_TOUCH_*` | Labels, slots and layout tokens |

### Gamepad adapter

| Symbol | Role |
| ------ | ---- |
| `PLAYER_GAMEPAD_STANDARD` | W3C **standard** mapping indices (left stick axes 0–1, d-pad buttons 12–15) |
| `PLAYER_GAMEPAD_POLL` | Poll preferences (prefer `mapping === "standard"`) |
| `playerGamepadInputPoll` | Read `navigator.getGamepads()` and apply snapshot polling |
| `playerGamepadInputPollSnapshot` | Apply one logical pad reading (dead zone + hysteresis + edge submit) |
| `playerGamepadInputRequireHardwareQuiescence` | Ignore held directions and jump until hardware releases (focus/block/pad switch) |
| `playerGamepadInputClear` | Gamepad-only clear (engaged directions, stick latch, pending) |
| `playerGamepadInputHandleDisconnect` | Active pad unplugged |
| `usePlayerGamepadInputListeners` | `requestAnimationFrame` poll, connect/disconnect, blur/focus, visibility, unmount |

### Input device management (Phase 04)

| Symbol | Role |
| ------ | ---- |
| `playerInputDeviceGetSnapshot` / `PeekActive` / `PeekAvailability` | Active input method vs hardware availability (no React store) |
| `playerInputDeviceNoteGameplayInput` | Tracks meaningful direction and jump presses |
| `playerInputDeviceSyncGamepadConnectionCount` | Updated from gamepad poll (connected count, not active device) |
| `playerTouchPadShouldShow` / `usePlayerTouchPadVisible` | Preferences + capability gating (visibility mode, size, position) |
| `usePlayerInputPreferences` / `PlayerSettingsControlsPanel` | Persisted controls + Settings → Controls UI |

All adapters stay mounted; the last meaningful press selects the active device.

## Data flow

```
Adapter (keyboard / touch / gamepad)
  → playerPress(action, source, id) / playerRelease(source, id)
  → held directions + latest direction edge + independent timed jump edge
  → usePlayerPhysicsSimulation (Rapier useBeforePhysicsStep)
      → playerMotionStep → playerReadMotionInput
      → one kinematic target and store frame
```

Movement, physics tuning and camera do not import keyboard types. Mapping uses the voxel face deltas (up = −Z, right = +X).

## Behaviour contract

| Concern | Behaviour |
| ------- | --------- |
| **Press** | One edge per keydown, pointer down or pad activation. Jump takes priority over a roll and can use its direction. |
| **Hold** | The simulation chains complete turns at tile boundaries. OS repeat is ignored. Held jump never repeats. |
| **Release** | Keyup does not clear pending (buffer may still apply when the cube becomes idle) |
| **Latest wins** | Each `submit` replaces the pending direction |
| **Simultaneous** | Competing submits in the same idle window resolve to the last direction |
| **Invalid tile** | A blocked move does not acquire a lock or repeat collision queries until intent, terrain or tuning changes. |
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
4. Session is not ready or the player is respawning
5. The tab is hidden or a binding capture is active

Touch and gamepad adapters call `playerIsGameplayInputBlockedFromDocument()` during poll/submit paths. Keyboard uses event target checks in addition.

## Lifecycle cleanup

All three listener hooks mount from `ScenePlayer`:

| Hook | Clears on blur / hidden tab | Unmount |
| ---- | --------------------------- | ------- |
| `usePlayerKeyboardInputListeners` | Full `playerDirectionalInputClear()` | Full clear + remove listeners |
| `usePlayerTouchInputListeners` | `playerTouchInputClear()` (+ canvas root blur) | Touch clear + remove listeners |
| `usePlayerGamepadInputListeners` | `playerGamepadInputClear()`; focus restore → quiescence | Gamepad clear + cancel rAF |

Unexpected capture loss cancels touch controls. Normal release removes the pointer before capture is released, so the ensuing lost-capture event cannot erase a buffered tap.

Keyboard blur uses full clear. Touch and gamepad use **source-aware** clear so a newer intent from another device is preserved.

## Touch pad UI

Mounted from `ShellSceneInset` when `usePlayerTouchPadVisible()` is true: user visibility mode (`auto` / `always` / `hidden`), viewport breakpoint, touch/coarse signals (including large touchscreens), size/position preferences. Uses `touch-action: none` on the control grid.

## Input preferences (Phase 05)

Versioned JSON in `localStorage` (`PLAYER_INPUT_PREFERENCES_STORAGE_KEY`). Loaded on `ScenePlayer` mount; changes apply immediately (no reload).

| Area | Settings |
| ---- | -------- |
| Keyboard | Primary + secondary `KeyboardEvent.code` per action; reserved-key and conflict validation |
| On-screen controller | **Show** toggle; when on, `auto` \| `always`; size; bottom-left / bottom-right |
| Gamepad | D-pad / left stick toggles; stick dead zone; selectable jump face button; active pad id + mapping (read-only) |

Existing v1 documents retain their storage key, directional keys, touch settings and pad settings. Missing jump bindings default to Space (or a free alternative if Space is already assigned) and button 0.

**Settings UI:** Sidebar → **Settings** (`/settings`), tab **Controls** (`PlayerSettingsControlsPanel`). Key binding capture uses `playerInputKeyCapture*` so gameplay handlers do not run while listening.

**Reset:** Per-section reset + “Reset all controls”; `playerInputPreferencesPeekLastResetScope()` drives in-dialog notices.

### Phase 04 hardening (shipped with Phase 05)

- Touch capability synced on pointer / `maxTouchPoints` media changes; large touchscreens show the pad in `auto` when coarse touch is available above the narrow breakpoint.
- Gamepad poll is ignored while the tab is hidden or the window lacks focus.
- `playerInputDeviceGetSnapshot` returns defensive copies; preferences snapshots are cloned on read.

## Manual verification

Use `pnpm dev` and check bindings after reload. Hold a direction, tap a competing direction, jump while rolling, switch devices and blur the window. Unplug the active controller while holding jump and reconnect; release all controls before resuming. Check a two-thumb jump on a physical touchscreen. `pnpm run validate` checks source and builds, not hardware behavior.