# Engine progress

_Last updated: 2025-12-19 (UTC). Program completion is milestone-based, not per-scenario verified._

| Capability | Status | Lab scenarios | Commits (recent) |
|------------|--------|---------------|------------------|
| Player roll / jump / gravity | implemented | movement-*, jumping-steps, gravity-ledge | `3cf82d4`, `8cf3509` |
| Chunk storage & incremental mesh | implemented | terrain-* (partial) | `beac3d4` |
| Seeded terrain | implemented | terrain-hills, island, lake | `d4f1d4b` |
| Swim / water sampling | implemented | water-swim | `43440a9` |
| Runtime metrics | implemented | performance-metrics-hud | `d4f1d4b` |
| Developer Lab shell | implemented | all runnable entries | `44c73a9`, `d4f1d4b` |
| Gameplay events & objectives | implemented | objectives-reach-destination | `946dd2e` |
| Hazard damage & health | implemented | hazards-floor-tile | `946dd2e` |
| World editor | pending | — | — |
| Entity navigation | pending | — | — |
| 1M voxel perf preset | deferred | voxel-million-storage | — |

**Manual verification:** not systematically recorded yet; use `/lab` and update scenario `status` to `manually_verified` after review.