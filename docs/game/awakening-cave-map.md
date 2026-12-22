# Awakening Cave — expanded playable chapter

The opening cave is a **211 × 241 m** authored cavern occupying the central part of the 2 km world coordinate envelope. Its 14 irregular pockets, winding tunnels and natural strata replace the previous rectilinear chambers. The cave is a cutaway isometric environment: no outdoor sky, no time limit, no mandatory route.

| Area | Natural features | Gameplay |
|---|---|---|
| The Awakening | Slate rock, scattered gravel, summon pad | Intro, resource shards, nearby save spring |
| Broken Ravine | Jagged rock and a 12 m fissure | Safe detour around the split, optional jump |
| Crystal Hollow | Broad mineral deposits, glassy formations, luminous voxel crystals | 30 XP at (-98,-55) |
| Stone Labyrinth | Branching, winding rock passages | Explore connections and orientation |
| Ancient Fault | Fossil traces, loose rocks, varied stone columns | 35 XP at (10,-81), hazard nearby |
| Underground Lake | Deep water, mud, moss, fungi and shoreline save springs | 35 XP at (-53,68), explore safe banks |
| Limestone Grotto | Calcite/flowstone and natural rocky pillars | Alternate return route |
| Divine Shrine | God's encounter and a save spring | Level 2 revelation, unlock the exit |
| The Exit | Sealed rock gate at x=40, destination (45,0) | Chapter I completion; Step outside into First Valley |

The three fragments total 100 XP and can be found in any order. Existing resources, abilities, pickup IDs and dialogue flags are preserved; the relocated fragment IDs remain stable. Older cave saves migrate to the updated geometry and retain the character and valid trail/checkpoint positions. Rediscover changed geography rather than automatically revealing new terrain.

## Natural checkpoint springs

Save points are clusters of **3, 6, or 8 flush square water cells** (compact, pool and wide footprint templates). Each cell overlays real solid floor, representing a shallow water surface, not a deep non-solid water voxel. Rolling onto any registered water cell or landing on it after a jump records the center safe tile, shows a ripple/glint and updates the map marker. Approaching or flying over without contact does not activate it. Deep water remains a terrain hazard. The spawn summon pad remains separate. IndexedDB saves the checkpoint via the existing milestone event.

## Ground and performance

Every in-bounds cave column has a physical support surface. Normal ground is at y=0; the deepest bedrock floor is at y=-12. Pools, fissures and any accessible lower ground end in actual terrain, so a fall is resolved by physical impact and existing height-based damage (3 m threshold), not an endless void. Respawn uses the current save spring; failed underwater landings are excluded from the exploration trail.

The authored geometry is stored once in sparse chunks. A 3×3 horizontal chunk window is active around the player, retaining spawn and the active checkpoint. Unloaded authored chunks remain serialized and are reactivated deterministically. With the new deep foundation there are 68,566 stored voxels, only 3,004 active at spawn; all 50,851 horizontal columns have support. The cave uses a local moving lantern, lower render pixel ratio, material-specific rock/mineral textures, and no giant rectangular zone outlines. The 490 registered nature-placement candidates are filtered to walkable local ground, excluded from checkpoints, encounters and pickups, and rendered in two instanced batches (regular and glowing). Large rock and crystal structures remain physical voxel terrain.

## Verification

- Full enlarged cave playthrough: all three fragments, Level 2, 729 m traveled, 8/9 areas discovered; the exit stopped the player at x=39 before the revelation and became reachable after it. Chapter I completion appeared.
- Static connectivity test confirmed every fragment and the shrine reachable from the spawn and no walkable route to the sealed exit. Opening the gate created a route.
- Stream regression verified retained far checkpoint support, gate edits while unloaded, complete world serialization and restored chunks.
- Static foundation test: zero bottomless columns. Live drop into the lake resolved a real impact, HP dropped to zero and the cube recovered at its previous checkpoint without adding a footprint or distance.
- Square springs: jump landing activated a 3-cell spring from its non-center tile, continuous rolling activated a second spring, and the new checkpoint marker/rest position survived IndexedDB reload in a separate QA adventure.
- Local material and nature props rendered in Crystal Hollow and the awakening area; all workspace typechecks and 648-file Biome check passed.
