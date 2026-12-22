# Chapter II — The First Valley (foundation)

The Awakening cave's registered chapter ending unlocks the **Step outside** action only after its threshold objective has completed. Chapter II opens at world tile (50, 0), just beyond the cave coordinate footprint, and has a 2,000 × 2,000 m streamed grass surface. The starting waypoint, open meadow and quiet clearing are independently discoverable. The first outdoor exploration destination is (128, 0). Terrain detail, creatures and elemental interactions are deliberately deferred until the next gameplay tests.

The chapter transition keeps the same IndexedDB save ID and atomically writes the completed source checkpoint and destination checkpoint. HP/EP/MP (including current values), XP, level, unlocked and equipped abilities, earned story flags and resources are preserved. The previous region's trail, jumps, discovered zones and consumed pickup IDs are carried in completed-region history. The new region starts with a new checkpoint, local map and pickup placements. Reload restores the current region, not the previous cave. If the active transition checkpoint is invalid, the completed source checkpoint can be recovered without mutating the original records until a new save is made.

Verified the full cave-to-valley flow through the real saved-game route in the ChatGPT browser: level 2, 3/6 HP, 28/28 EP, 1/14 MP and Enhanced Jump carried forward. A valley vitality shard increased HP to 4/6. Reload restored the same save, region, tile (56, 2), stats, ability and 8 m traveled.

## Playable level

The 2 km square remains streamed, with deterministic registered terrain patches in the playable valley: stone ridges, mud flats, sand banks, the deep Silver River, a wooden bridge at z=-9, jumping stones at z=9, and the Whispering Grove. Vertical terrain chunks are retained and unloaded along with their horizontal floor chunk. Refreshing an older save applies the authored terrain to its loaded chunks without resetting collected items or character progression.

There are six discoverable zones, eight soul fragments worth 260 total XP, HP/EP/MP restoration shards, three checkpoint anchors, and a sharp-rock hazard. A returning Level 2 player needs 150 additional XP to reach Level 3; the standalone fixture can also reach Level 3 from Level 1 by collecting all eight. The river may be crossed on the bridge, by jumping between the stepping stones, or by exploring around the banks; the water is a deep fall hazard, not a swimming tutorial. Failed jumps into the river trigger checkpoint recovery and do not award a completed jump or an underwater footprint.

The final objective is registry-driven: reach Level 3, complete the divine revelation at (125,-3), then visit (128,0). Reaching the landmark before the revelation does not complete the level. Strength Surge unlocks at Level 3; existing ability and stat systems are reused. Chapter II completion persists in the same adventure, with no new region until authored.

### Verification

- Real saved adventure entered from Chapter I: reached Level 3 with 265 cumulative XP, discovered all six zones, crossed the bridge, verified Level 2 dialogue/ending remained locked, completed the revelation and reached the landmark. Reload restored Chapter II completion, both abilities, 156 m traveled and 136 explored tiles.
- Standalone fixture: collected all eight shards from Level 1 to Level 3 (260 XP), reached all six zones and completed the chapter. Activated Strength Surge (real EP cost).
- Independently jumped between both southern stepping-stone gaps; two successful landings were recorded and the opposite bank reached. Rolling into the river was blocked; an unsafe jump caused death and recovery at (94,-9), retaining earned XP and leaving the trail unchanged.
- Workspace validation: all 14 typechecks and 642-file Biome check passed. No browser errors in the completed persistent save.
