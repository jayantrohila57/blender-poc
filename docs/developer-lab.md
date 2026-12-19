# Developer Lab

Route: `/lab` (linked from the app sidebar).

The Lab reuses the production engine (`SceneGameCanvas`, `SceneWorldRig`, Rapier, chunk volumes, player controller). Scenario switching calls `worldAttemptAtomicSessionReplacement` or terrain/gameplay loaders — never a parallel physics stack.

## Layout

- **Scenario nav** — categorized, searchable list (`modules/lab`).
- **Viewport** — inset canvas + touch pad.
- **Inspector** — Player, World, Gameplay, Performance (shell inspectors are disabled on `/lab` to avoid duplicate layers).

## Registry

`modules/lab/lab-scenario-registry.ts` — **16** purpose-built scenarios. Layouts live in `modules/lab/utils/lab-scenario-volumes.ts` (not generic `worldLoadTerrainScenario` / terrain presets).

Progress matrix: `docs/lab-scenario-matrix.md`.

Fields:
- `status` — engine/layout (`implemented`, `incomplete`, …)
- `manualVerification` — `pending`, `verified`, `blocked_hardware` (gamepad)

Runnable scenarios dispatch through `labPublishBuiltScenario` → `labRunScenario`.

## Manual verification

The Lab is for interactive engineering checks. Features are not marked `manually_verified` until exercised in the browser.

Future attribute, elemental, and ability scenarios are outlined in [game-design/developer-lab-roadmap.md](./game-design/developer-lab-roadmap.md) (proposed; not registered in the scenario count).