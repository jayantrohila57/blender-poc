# Awakening Cave — map proposal

Status: first playable implementation available at `/game/levels/awakening-cave`; new adventures begin in this cave. The flat ground exploration level remains a separate mechanical test.

## Scale and restrictions

- Whole world coordinate space: 2,000 × 2,000 m, one-meter tiles.
- First cave footprint: approximately 100 × 80 m (x -50…49, z -40…39). Allocate only its actual chambers, passages, and walls.
- Center spawn at (0, 0), using the existing 3×3 summoning platform and laser scan.
- No visible exterior, no countdown, no forced path. Use a cutaway roof and irregular rock walls to preserve isometric readability.
- Map begins undiscovered except Awakening Site; reveal named areas and visited tiles through actual exploration.

## Topology (north is negative z)

```text
                        ECHO CHAMBER
                   (−24, −20) · 30 XP
                   /                 \
             FISSURE                 resolve passage
           (−14, −9)                   /
              /                 RESOLVE CHAMBER
             /                     (+20, −21) · 35 XP
            /                     /          \
 AWAKENING SITE —— INNER HALL ———/        GOD'S SHRINE —— THRESHOLD
      (0, 0)          (+14, 0)             (+33, 0)       (+45, 0)
            \                             /
             \                           /
               SILENT RESERVOIR —— south passage
                 (−5, +22) · 35 XP
```

Coordinates indicate proposed centers, not hard geometry. Shape chambers organically inside their approximate envelopes, with rounded/chamfered voxel corners, varying widths, and safe visible turns.

| Zone | Approximate envelope | Job in the chapter |
|---|---|---|
| Awakening Site | x −7…7, z −6…6 | Summoning, divine introduction, safe movement practice |
| Echo Chamber | x −36…−15, z −30…−12 | First fragment; navigate uneven passage and learn trail |
| Fissure | x −19…−8, z −15…−5 | Short jump route, longer walkable bypass |
| Inner Hall | x +8…+20, z −6…6 | Main junction and orientation landmark |
| Silent Reservoir | x −16…+6, z +14…+33 | Second fragment; dry ledges first, water behavior later |
| Resolve Chamber | x +10…+29, z −31…−12 | Third fragment; navigate stone pillars |
| God's Shrine | x +27…+39, z −7…7 | Level 2 divine reconnect and checkpoint |
| Threshold | x +40…+49, z −4…4 | Sealed passage and light, no exterior map |

Connections should be at least 3 tiles wide in normal passages; give obstacles a playable bypass. The top and bottom branches both reconnect to the shrine. The inner hall creates a shorter orientation route, not a mandatory sequence. At least one complete route to every fragment should require only ordinary rolling and jumping.

## Progression and discovery

- God grants basic movement, stats and an incomplete explanation at awakening.
- The three soul fragments grant 30 + 35 + 35 XP in **any order**. No repeated XP from revisiting the same fragment.
- At 100 cumulative XP, Level 2 restores the divine connection. The shrine interaction gives the next narrative fragment; the threshold becomes available.
- On arrival at the threshold, stop Chapter 1 without revealing the next region.

## Implementation and verification order

1. **Geometry only:** sparse walkable cave, real stone walls, connected paths, summoning platform, safe start and exit tile. Keep the flat test unchanged.
2. **Navigation verification:** map discovery, persistent trail, zone entry/exit, two independent routes, jumps across the fissure, checkpoint restore.
3. **Narrative and pickups:** god encounter, proximity-based dialogue, soul fragments and level-triggered second contact.
4. **Threshold and polish:** accessible gate, lighting and sound, chapter-end transition. No outside world art until the cave itself works.

Do not add extra systems, enemies, or procedural terrain while this opening is being tested. Preserve the existing movement and save modules; registry data should own zone IDs, locations, rewards, and dialogue.
## Death presentation

At zero HP the cube turns warm red, and a red laser grid erases its volume from top to bottom. After the roughly 1.85-second sequence, the existing blue scanner rematerializes it at the last checkpoint. Input stays locked during the transition; XP and collected items are preserved. Reduced motion skips the scan.
