# Ground exploration milestone

The first playable test is a 2 km × 2 km coordinate grid centered on the origin. New adventures start at (0,0), with a test destination at (128,0), deliberately 128 meters away to test repeated streaming transitions without waiting for a full kilometer traversal. No time limit, path constraints, story, enemies, or obstacles.

The world is flat stone, generated deterministically in 16×16 chunks around the player. Only the nearby 5×5 chunks and the spawn chunk are allocated, instead of eagerly materializing four million voxels. Traversal uses the production voxel collision system, not a separate demo.

Visited tiles leave non-colliding footprints on the ground. The sparse exploration record and cumulative traveled distance are saved in IndexedDB alongside player position and world state. The local, region and full overview maps show the player, start, destination, and discovered trail, and report distance remaining. The cave narrative is deferred until this traversal loop works.

The movement pad is always visible in this test, including desktop. It uses the existing device-neutral touch/keyboard controller; jump is available with Space or the on-screen jump button. A stationary or directional jump is recorded only after landing. Airborne columns are shown as dashed map segments, not ground footprints; horizontal flight distance and jump history survive saves.

Directional jumps distribute two quarter turns per airborne tile over ballistic flight time: one full revolution per two-tile leap. Buffered jumps carry the preceding roll heading when no new direction is held; the body tumbles in the air and snaps to a valid cube orientation on landing.

Ground rolling is tuned to 9 m/s nominal (fixed-step quantized), with interpolated render poses and a support-height camera anchor to avoid visual bobbing at roll boundaries or through a jump.

The ground test uses game-feel gravity (24 m/s²) and 1.25 m jump height, giving a ~0.65 second ballistic jump without changing the two-tile reach or air rotation.

Air translation progresses monotonically by one tile per segment; the rotation multiplier applies only to the orientation, not displacement. The air turn eases in and out at launch/landing and maintains angular speed at same-direction tile boundaries. Mid-air directional inputs redirect the upcoming segment; they do not cut across an already-committed tile.
