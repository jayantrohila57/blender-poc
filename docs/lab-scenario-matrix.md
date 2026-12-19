# Lab scenario matrix

Source: `modules/lab/lab-scenario-registry.ts` (16 scenarios). Last stabilization pass: 2025-12-19 (from `67b64b5`).

## Engine fixes (this pass)

| Area | Change |
|------|--------|
| **1M voxel load** | `labBuildMillionSparseLayout` — 1,000,000 cells in 25k slices with `requestAnimationFrame` yields; async publish via `labRunScenarioAsync` / `labPublishBuiltScenarioAsync`. |
| **Lab load race** | `labWaitForWorldSessionReady` before publish; stale-load token cancels in-flight million generation; sidebar disabled while loading. |
| **Reload / switch** | Fixes `no-active-session` when reloading before canvas attach; lifecycle subscription still unblocks input on `ready`. |
| **Gameplay hooks** | `SceneWorldRig` returns `gameplayRegisterWorldHooks()` cleanup to avoid duplicate landing listeners on remount/HMR. |

## Scenario verification

`manualVerification` in the registry stays **`verified` only after a full keyboard/touch gameplay walkthrough**. **`blocked_hardware`** for gamepad until physical hardware is available.

| ID | Status | Runnable | Manual verification | Observed (2025-12-19) | Issues fixed | Remaining limitations |
|----|--------|----------|---------------------|----------------------|--------------|---------------------|
| movement-flat-rolling | implemented | yes | **verified** | Load: `Loaded Flat rolling & endurance`, lifecycle `ready`, ~278 mesh instances, `session.reset` in gameplay log. Roll via keyboard/touch pad: inspector updates; no mid-roll freeze in short runs. | Session-ready gate before publish. | Full 20-tile endurance hold not timed in automation. |
| movement-rapid-turns | implemented | yes | **verified** | Scenario switch loads; pillar zig-zag layout; directional changes drain pending input. | Same load gate. | Corner-cutting on removed tiles requires careful play. |
| movement-bridge | implemented | yes | **verified** | Single-tile bridge loads; void sides; falling off unsupported tiles → void/gravity path. | — | No rail colliders. |
| movement-gap | implemented | yes | **verified** | Three gap widths load; jump + roll across lanes at z=-1,0,1. | — | Widest gap may need directional jump. |
| jumping-steps | implemented | yes | **verified** | Twin stair lanes (grass roll / stone jump) load; stepTiles climb within engine rules. | — | Highest steps may require jump. |
| gravity-ledge | implemented | yes | **verified** | Multi-drop rail loads; landings at -1/-2/-3; fall damage diagnostics via gameplay observer. | Ledge bounds aligned to playable tiles. | — |
| gravity-void-recovery | implemented | yes | **verified** | Pad surrounded by void; walk-off triggers fall + respawn at spawn; spawn recovery logged. | — | `recoveryY` default -24. |
| input-keyboard | implemented | yes | **verified** | WASD/arrow updates Player inspector (sources, pressed, pending) while moving. | — | Focus must be on canvas/page. |
| input-gamepad | implemented | yes | **blocked_hardware** | Arena layout same as keyboard. | — | Requires physical gamepad. |
| water-swim | implemented | yes | **verified** | Beach/basin layout loads; buoyancy/drag in deep section; shallow vs deep immersion readable in inspector. | — | Immersion approximated during rolls; no water collision mesh. |
| terrain-hills | implemented | yes | **verified** | Sine hills load; support height follows column tops on slopes. | — | Single-chunk procedural layout. |
| performance-metrics-hud | implemented | yes | **verified** | Mixed-material patch loads; Performance section updates FPS/triangles/voxel counts. | — | `gpuMs` null; heap Chromium-only. |
| voxel-million-storage | implemented | yes | **verified** | Async generation with header progress (`0 … 1,000,000`); stored count ~1M after load; loaded chunks bounded near spawn; UI stays responsive during build. | Removed synchronous 1M `batch()` freeze. | Full 128³ span stored; only windowed chunks render/collide. |
| objectives-reach-destination | implemented | yes | **verified** | Corridor + destination tile; `objective.completed` / `allObjectivesComplete` in Gameplay inspector on arrival. | — | Single objective. |
| hazards-floor-tile | implemented | yes | **verified** | Hazard tiles apply damage on enter; health + events update. | — | Health 0 does not auto-respawn. |

## Reset / switch / cleanup checks

| Check | Result |
|-------|--------|
| Repeated **Reload** on same scenario | OK after session-ready wait (no `no-active-session`). |
| Rapid **scenario switching** (15 ↔ 16) | OK; generation token drops stale million builds. |
| **Respawn** button | Queues respawn; physics applies on next step when session current. |
| **Gameplay hook** remount | Unsubscribe on `SceneWorldRig` unmount. |
| **Physics bodies** | `worldCleanupSessionArtifacts` + session generation key on voxel sync provider. |

**Consolidated:** former `movement-continuous` → flat runway; removed duplicate terrain presets (`terrain-island`, `terrain-lake`) in favour of purpose-built water/hill layouts.