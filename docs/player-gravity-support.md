# Player gravity and ground support (Phase P1)

## Authority

- **Gravity** and vertical integration come from Rapier via `ScenePhysicsProvider` (`PHYSICS_WORLD.gravityMetersPerSecondSquared`).
- **Horizontal play** remains scripted kinematic rolls; **vertical loss of support** uses dynamic Rapier bodies until a valid landing surface is found.

## State model

| `groundSupportState` | Meaning |
| -------------------- | ------- |
| `grounded` | Logical voxel support under the cube footprint; kinematic idle hold |
| `unsupported` | Brief transition before fall when support queries fail while idle |
| `falling` | Dynamic body; rotation locked; horizontal velocity damped |
| `landing` | Floor contact + low vertical speed; kinematic settle then idle |

`movementState` still drives rolls (`rolling`, `settling`) and aligns with `falling` / `landing` during vertical physics.

## Support queries

- **Logical:** `worldQueryMinSupportTopUnderCube` / block `physical.collision` (water and air excluded).
- **Physical:** Rapier contact manifolds; normals with `normal.y >= PLAYER_PHYSICS.groundContactNormalMinUpComponent` count as floor (walls/ceilings rejected).

## Recovery

- Missing support while **idle** → fall; **no** immediate spawn teleport (`deferred-fall` diagnostic).
- **Out-of-world** (`position.y < PLAYER_PHYSICS.outOfWorldMinCenterYMeters`) → forced spawn recovery (`out-of-world` diagnostic).
- Session replace / init still use spawn resolution hooks; falling phases skip volume-sync recovery until landed.

## Tuning

All vertical gameplay tuning lives in `modules/player/player-physics.constants.ts` (shared gravity reference from `modules/physics`).