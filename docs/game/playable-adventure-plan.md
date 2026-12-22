# Cube — first playable adventure

**Status:** Proposed, 2026-12-22. This is a gameplay plan for the active Game app, not a change to the previously agreed game design or a commitment to implement every future mechanic.

## The game

You awaken in a strange world as a small magical cube. A distant landmark gives you a reason to move. The world is peaceful at first, but terrain and unfamiliar elements challenge you. Explore, find a way through, leave your own trail, survive, and discover new powers.

**Player promise:** the world gives you a destination, but never dictates your route.

**Core loop:** observe → choose a route → traverse or change terrain → discover or collect → reach a checkpoint/destination → unlock a new way to interact.

Combat, settlements, quests and guilds can grow out of this loop later. They are not needed to prove the game.

## First complete level: The Awakening (working title)

A compact, handcrafted forest region of about 40 × 40 one-metre tiles; aim for 5–10 minutes of play. This is deliberately smaller than the eventual large interconnected regions.

```text
                    ANCIENT SHRINE (destination)
                        /               \
                rocky ridge           wooded bank
                      /                   \
         climb / jump route          river crossing
                    \                     /
                    checkpoint / clearing
                              |
                         wake-up point
```

The cube is white, the camera is fixed isometric, and the environment is minimalist voxel nature. Start with a flat clearing, a slight height change, a visible river and a recognisable shrine. Two genuinely different ways across the river/ridge should lead to the same destination: physical traversal around the bank and a player-built crossing using available blocks and interactions. No objective arrow that dictates a single route.

On arrival, activate the shrine, award a discovery reward, and unlock one existing ability (recommend enhanced jump). A second short challenge lets the player use that ability immediately. Elemental powers such as freezing water are a subsequent design milestone, not assumed to exist already.

## Build order (each phase ends in play)

| Phase | Deliverable | Done when |
| --- | --- | --- |
| 01 — Player feel | One small movement area in Game; roll, turn, stop, jump, climb, gravity, landing and camera tuning | Tap and hold, rapid reversals, edge falls, steps, and respawn are predictable; no frozen pose, input loss or obvious jitter |
| 02 — World | First handcrafted area; origin, safe path choices, elevated landmark, river and ridge; readable depth | Player can see destination and navigate without a guided sequence; scene renders smoothly on desktop |
| 03 — Trail-making | One clear place/remove interaction and a limited supply of construction blocks | Both intended routes can reach the checkpoint using the same production world-mutation API; invalid placement explains why |
| 04 — Survival | HP, EP, MP, one hazard, fall damage, checkpoint recovery | Hazard and fall consequences are readable; death returns to checkpoint without trapping the player |
| 05 — Progression | Real shrine objective, discovery XP/reward, one ability unlock, second traversal challenge | Goal completes only once; the new ability is usable and the final challenge is completable |
| 06 — Complete loop | Start, play, completion, restart/continue flow, minimal HUD and audio/visual feedback; save checkpoint | A new player can finish without opening an inspector or developer tools; save/reload and restart work |

The first public demo target is completion of Phase 06, not completion of every possible registry category.

### Design and implementation constraints

- Reuse the Game app, `@assets/registry`, production player/world/scene/gameplay/ability modules and existing scenario/layout definitions. No new Lab/Library app.
- Level definitions reference registered block, biome and ability IDs, attributes, and movement permissions. Authored voxel placements, spawn and objectives belong to registered level data; actual movement, collision and ability rules remain in modules.
- The current Game level runtime enforces allowlists and HP/EP/MP tuning but seeds a flat biome floor. Next connect it to an authored volume and objective. Keep the sandbox available for development until the first adventure works.
- Prefer building features once and tuning them with actual play. No second physics engine, no duplicate rendering path, no one-off level scripts that bypass production behavior.
- Maintain keyboard support first. Reuse device-neutral input for touch and gamepad; verify physical controllers separately.
- Recommend free baseline rolling; EP is spent on strenuous actions and construction, MP on powers. Checkpoint-only recovery in the first adventure. These are proposed game balance decisions to confirm, not previously agreed rules.
- Dash has a known design gap: it shares ice-slide logic today. Do not make dash a required traversal mechanic until separate dash behavior is verified.
- Defer large procedural worlds, NPCs, combat, dungeons, guilds, elemental combinations and custom class progression until the first loop is enjoyable.

## Start now

Make Phase 01 playable in Game. Use a simple registered flat/step/edge movement fixture rather than build a new development app. Start with roll/stop/turn only, then vertical movement. Use the existing player inspector behind development controls. No game-content or engine rewrite is needed to begin.
