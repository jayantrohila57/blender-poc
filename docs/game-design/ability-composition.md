# Ability composition

**Status:** **Proposed** — future system; **no** ability editor or composition UI in this documentation task.

## Purpose

Allow players to assemble custom ability **loadouts** from unlocked primitives:

- Primary and secondary elements
- Delivery (projectile, aura, tile placement, self-buff)
- Targeting (direction, ground target, auto-aim)
- AoE, duration, intensity, range
- Environmental interaction hooks
- Resource consumption profile
- Status effect bundles

Examples: fire projectile, water barrier, earth platform, air-assisted jump, ice bridge, lightning switch trigger, nature vines, light flare.

## Composition Manager (proposed)

Sits beside Ability Manager:

1. Validate composition against **compatibility matrix** (elements + delivery + effects).
2. Compute **total costs** (MP, EP, cooldown floor).
3. Assign synthetic `abilityId` (`composed:<hash>`) for save games.
4. Reject invalid or unbounded configs before registration.

## Safety rules (proposed)

| Risk | Mitigation |
|------|------------|
| Invalid element pairs | Denylist + require registered combination reaction |
| Incompatible effects | Schema tags (`harmful`, `terrain_mutation`) mutual exclusion |
| Excessive resource drain | Max cost multipliers per player level |
| Unbounded reaction chains | Shared processor `maxChainDepth` and per-composition reaction whitelist |
| Spam / machine-gun | Global GCD and minimum cooldown |
| Terrain griefing | Mutation caps per minute; adventure permissions |

## Data flow

Compositions are **serialized** in player persistence as recipe ids + slider values (when approved), not executable scripts.

## Dependencies

Requires stable Ability Manager, Elemental registry, Status Effect catalog, and reaction processor before player-facing composition ships.