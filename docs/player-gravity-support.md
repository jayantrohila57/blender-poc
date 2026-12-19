# Player motion, gravity and support

## Pose ownership

`usePlayerPhysicsSimulation` is the sole body writer. Rapier supplies the fixed clock (`PHYSICS_WORLD.fixedTimestepSeconds`, 60 Hz), a position-kinematic cuboid, world colliders and render interpolation. The player controller integrates its own gravity against the same solid voxel data. It never switches the body to dynamic or waits on solver velocity or contact normals. Non-voxel dynamic props do not constrain the player.

On each pre-step the hook checks body, active session, generation, lifecycle and scene revision. `playerMotionStep` reads the previous immutable Zustand frame and the latest [input](./player-input.md). It returns the same frame at unchanged rest. A changed frame supplies both Rapier targets and one store publication. React never feeds the interpolated mesh transform back through a changing rigid-body `position` prop. Direct translation/rotation is reserved for spawn.

The camera samples the interpolated mesh after physics. It follows actual height during climbs and flight, ignores the small roll arc relative to its **current** elevation, and smooths translation with a fixed isometric orientation.

## Transitions

`PlayerMotion` is a discriminated union. There is no parallel rolling flag, settling counter, body-mode switch or world write lock. `tilePosition` is the last committed tile during an edge; `position` is the continuous centre. The inspector also shows the destination.

- **Respawning → idle:** only after resolving a supported spawn and initializing the mounted body. A missing spawn waits for a new volume revision or session, with gameplay gated.
- **Idle / landing / blocked:** grounded and immediately interruptible by a jump or a new direction. Loss of support enters falling. Rejected moves remain blocked until release, changed intent, tuning or terrain. No action returns to idle.
- **Climbing → rolling:** lift in the source column with a smooth vertical profile, then pivot at the raised base. A roll starts directly on level terrain. Turns finish after an integer number of physics steps and commit a normalized cube symmetry and exact tile centre. The next state is idle or falling, depending on support. Direction changes and jumps buffer during a turn.
- **Jumping → falling:** launch once, preserving orientation. At apex or ceiling contact, vertical motion turns downward. Only falls from support loss have coyote time; launching consumes it. A buffered jump can launch after landing, never grant a second airborne jump.
- **Falling → landing:** clamp to the first crossed support top plus cube half extent, record impact and drop from peak, and zero velocity. A void below the recovery threshold enters respawning. A real lower surface takes precedence over void recovery.

## Collision and edits

The world caches sorted collision-enabled cell tops per column and session revision. Support is the highest top at or below the feet. The next solid bottom above them is the ceiling. Adjacent tiles sharing just an edge are not support; air and water are ignored.

For a cardinal quarter turn the cube sweeps only two columns, from the pivot plane to `sqrt(2)` cell heights. With full-cell solids the two column clearance checks cover the entire arc, including overhangs. A contiguous riser can be climbed within the configured step limit, provided there is also clearance for the lift. A missing destination floor permits a completed quarter turn followed by a vertical fall.

Air motion uses `y + vy·t − g·t²/2`. Horizontal travel commits one cardinal edge at a time. Before an edge starts, check the lowest feet and highest head (including an interior apex) over its entire duration against **both** columns. An obstructed edge waits for clearance while gravity continues; it cannot clip a corner or land straddling a wall. Steering changes the next edge, not the current one. Travel time per edge is the nominal time to apex divided by jump tiles, rounded up to physics ticks. The requested range is a maximum, not a guaranteed landing.

Edits invalidate the query context. A new obstruction cancels an unsafe edge to its last clear anchor; loss of destination support leads to a fall. If a solid now occupies the anchor, recover at a validated spawn. Reset/load prepares a replacement before changing lifecycle, clears input and diagnostics, and keys scene sync by generation. Old callbacks cannot drive the new session. Preferences survive replacement.

## Tuning and manual inspection

`modules/player/player-physics.constants.ts` defines defaults and control ranges. Player → **Physics & terrain** changes runtime values without persisting them as user controls. Active flight keeps its tuning; an in-progress turn keeps its duration.

- Roll speed 6 m/s, climb speed 5 m/s, max step 1 tile (0 disables), drops enabled.
- Gravity 9.81 m/s², jump height 1.6 m. Launch velocity 0 means derive `sqrt(2gh)`; a positive m/s value overrides height.
- Jump distance 2 tiles, air steering 1 (0 disables; intermediate values restrict steering to an initial fraction of nominal flight), buffer 180 ms, coyote 110 ms, void recovery centre Y −24 m.

Export custom worlds first. Presets replace the session. From spawn, move right (+X): **Gap** for a two-tile jump or void fall, **Drop** for a two-level landing, **Steps** for raised jumps and climbing, **Wall** for refusal, **Ceiling** for a clipped vertical jump, **Bridge** for a narrow sparse world. **Remove support** mutates the live volume. **Flat** restores the seeded floor. Inspect state, quaternion, velocity, target, collision, last landing, spawn and revision. Repeat while holding directions, changing direction mid-turn and loading/resetting during motion.