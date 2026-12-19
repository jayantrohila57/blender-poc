# Gameplay philosophy

**Status:** **Agreed** (aligns with [cube-game-idea.md](../cube-game-idea.md) and engine module boundaries).

## What Cube is

Cube is a **minimalist isometric voxel environmental adventure**. The world is built from 1 m unit cubes (`modules/voxel`). Players explore interconnected regions, discover routes, overcome obstacles, and reach destinations. There is often **no single authored path** — trail-making and adaptation are core experiences.

## Core pillars

1. **Exploration** — Unfamiliar space, hidden areas, and readable landmarks.
2. **Trail-making** — Player-authored routes through terrain (construction, clearance, elemental manipulation).
3. **Adaptation** — Obstacles admit **multiple valid solutions** (physical traversal, tools, elements, cooperation with world systems).
4. **Survival** — Environmental hazards (falls, water, heat, hazards) matter; health and resources create tension without dominating every moment.
5. **Progression** — Growth unlocks **new ways to interact** with the environment, not only bigger numbers.

## Design constraints for systems

- **Reusable engine systems** — Mechanics are data-driven (registries, managers, events), not one-off level scripts.
- **Physical truth where possible** — Rapier kinematic player, voxel collision, block properties feed gameplay (see [material-properties.md](./material-properties.md)).
- **Combat is optional later** — May appear for creatures and dungeons; must not become the **sole** progression vector.
- **No class lock-in at architecture level** — Progression supports exploration, construction, elemental mastery, puzzles, survival, and combat without forcing a fixed class tree (specializations remain future design).
- **UI reads snapshots** — Gameplay modules publish state and events; shell/scene inspectors are consumers, not owners of rules.

## Relationship to the Developer Lab

The Lab (`/lab`) exercises the **production engine** with purpose-built volumes. Gameplay design specs must remain testable through Lab scenarios ([developer-lab-roadmap.md](./developer-lab-roadmap.md)) without requiring adventure content.

## Non-goals (this design program)

- Final numeric tuning (regen rates, XP curves, damage formulas).
- Adventure narrative, quest text, or UI chrome.
- Level-specific hacks that bypass world mutation APIs.