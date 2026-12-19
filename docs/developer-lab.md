# Developer Lab

Route: `/lab` (linked from the app sidebar).

The Lab reuses the production engine (`SceneGameCanvas`, `SceneWorldRig`, Rapier, chunk volumes, player controller). Scenario switching calls `worldAttemptAtomicSessionReplacement` or terrain/gameplay loaders — never a parallel physics stack.

## Layout

- **Scenario nav** — categorized, searchable list (`modules/lab`).
- **Viewport** — inset canvas + touch pad.
- **Inspector** — Player, World, Gameplay, Performance (shell inspectors are disabled on `/lab` to avoid duplicate layers).

## Registry

`modules/lab/lab-scenario-registry.ts` is the source of scenario metadata (id, category, status, capabilities, instructions). Status vocabulary: `pending`, `in_progress`, `implemented`, `manually_verified`, `blocked`, `deferred`.

Runnable scenarios dispatch through `labRunScenario` in `modules/lab/utils/lab-run-scenario.ts`.

## Manual verification

The Lab is for interactive engineering checks. Features are not marked `manually_verified` until exercised in the browser.