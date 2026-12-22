# Developer Lab

> Historical application notes: Standalone Lab and Library apps were removed on 2026-12-22. Their reusable modules, registries and asset definitions are retained; the former app routes are not active.

Application: **`apps/lab`** (port **3001**). Routes: `/` engine dashboard, `/playground` scenario runner, `/map` map lab, `/player/abilities` ability manager, `/environment` environment manager, `/game-prototype/*` integrated playable prototype, `/playground?system={id}&scenario={id}` scoped workspaces (legacy `/w/[systemId]/[view]` redirects). Legacy `/lab` redirects to `/playground`.

The Lab reuses the production engine (`SceneGameCanvas`, `SceneWorldRig`, Rapier, chunk volumes, player controller). Scenario switching calls `worldAttemptAtomicSessionReplacement`, `environmentLoadSessionAsync`, or terrain/gameplay loaders — never a parallel physics stack.

## Layout

- **Scenario nav** — categorized, searchable list (`modules/lab`).
- **Viewport** — inset canvas + touch pad.
- **Inspector** — Player, World, Gameplay, Performance (shell inspectors are disabled on `/lab` to avoid duplicate layers).

## Registry

`modules/lab/lab-scenario-registry.ts` + `lab-scenario-registry-ext.ts` — **36** scenarios. Layouts live in `modules/lab/utils/lab-scenario-volumes.ts` (not generic `worldLoadTerrainScenario` / terrain presets).

Progress matrix: `docs/lab-scenario-matrix.md`.

Fields:
- `status` — engine/layout (`implemented`, `incomplete`, …)
- `manualVerification` — `partial`, `verified`, `blocked_hardware` (gamepad), `pending`, `not_run` (see `docs/lab-scenario-matrix.md`)

Runnable scenarios dispatch through `labPublishBuiltScenario` → `labRunScenario`.

## Manual verification

The Lab is for interactive engineering checks. Registry `manualVerification: verified` requires completing each scenario’s instructions in the browser—not merely loading the layout.

Future attribute, elemental, and ability scenarios are outlined in [game-design/developer-lab-roadmap.md](./game-design/developer-lab-roadmap.md) (proposed; not registered in the scenario count).
## Scenario organization

All 36 scenarios have one canonical owning system (or Integration). Dashboard links open filtered playable scenario groups, not static workspace placeholders. Deep links select a registered scenario; Player's focused views remain a curated cross-system workspace. The legacy Abilities route redirects to Player Abilities.

## Player workspace

Open `/player/movement`, `/player/abilities`, or `/player/animations`. Movement scenarios are grouped by ground, vertical, fluids, surfaces, moving supports and input. The ability view uses the existing ability manager arena (including the Arcane ward status effect). The animation view displays live procedural motion state and step progress using the same player controller; visual-only effects such as a rendered shield are future work. All existing scenarios and the general playground remain available.
