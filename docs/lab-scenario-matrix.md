# Lab scenario matrix

Source: `modules/lab/lab-scenario-registry.ts` (16 scenarios).

| ID | Status | Runnable | Manual verification | Notes |
|----|--------|----------|---------------------|-------|
| movement-flat-rolling | implemented | yes | pending | Endurance runway |
| movement-rapid-turns | implemented | yes | pending | Pillar zig-zag |
| movement-bridge | implemented | yes | pending | Void on sides |
| movement-gap | implemented | yes | pending | 1 / 2 / 3 tile gaps |
| jumping-steps | implemented | yes | pending | Twin 1–4 rises |
| gravity-ledge | implemented | yes | pending | Three drop heights |
| gravity-void-recovery | implemented | yes | pending | Void surround pad |
| input-keyboard | implemented | yes | pending | Corner colour cues |
| input-gamepad | implemented | yes | blocked_hardware | Needs gamepad |
| water-swim | implemented | yes | pending | Beach + deep basin |
| terrain-hills | implemented | yes | pending | Custom sine hills |
| performance-metrics-hud | implemented | yes | pending | Mixed materials |
| voxel-million-storage | implemented | yes | pending | 1M sparse, windowed load |
| objectives-reach-destination | implemented | yes | pending | Gameplay objective |
| hazards-floor-tile | implemented | yes | pending | Multi hazard tiles |

**Consolidated:** former `movement-continuous` → flat runway; removed duplicate terrain presets (`terrain-island`, `terrain-lake`) in favour of purpose-built water/hill layouts.

**Statuses:** `implemented` = dedicated volume + handler; `manualVerification: verified` only after browser playthrough.