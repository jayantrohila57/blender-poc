# Lab scenario matrix (36)

Sources: `modules/lab/lab-scenario-registry.ts`, `modules/lab/lab-scenario-registry-ext.ts`.

**Verification pass:** `0a51fc6` + manual sweep (browser load smoke, map UI, collectibles objective wiring). Registry field `manualVerification` is synced with the inspector status panel.

**2026-12-22 automated browser verification:** all 36 registered layouts generated successfully, with valid configured spawns, non-empty voxel storage and in-bounds tile objectives. Fixed the gravity-zone spawn, low-gravity sand region and out-of-bounds objectives. Fixed the million-voxel generator: exactly 1,000,000 distinct stored cells, 5,002 loaded near spawn, valid grass-pad spawn. All 18 Player Movement scenarios also loaded in the live Lab with input gate open, accepted keyboard movement and changed player tiles without browser runtime errors. These are structural and input smoke checks, not full per-scenario gameplay checklist sign-off; physical gamepad verification remains blocked.

## Summary counts

| `manualVerification` | Count | Meaning |
|----------------------|------:|---------|
| `partial` | 35 | Runnable; load and/or UI checks passed; full gameplay checklist not completed for every bullet |
| `blocked_hardware` | 1 | `input-gamepad` (no gamepad in CI/agent browser) |
| `verified` | 0 | None — no scenario received end-to-end checklist sign-off this pass |
| `pending` | 0 | — |

**Implementation:** all 36 `status: implemented`, `runnable: true`.

## Capability verification (cross-cutting)

| Area | Status | Notes |
|------|--------|-------|
| Resource / EP gating | partial | Jump, swim burst, place/break/push/pull/construct; `ability.failed` on insufficient EP; full drain→exhausted→recover loop not held long in session |
| Collectibles + objectives | partial | `collect-all` objective + scenario XP; fire points on pickup; five-pickup completion not finished in browser |
| XP + Soul rewards | partial | Separate dedup keys (`:xp` / `:soul`); `objectives-reach-destination` + challenge profiles configured; destination roll not replayed |
| Push / pull | partial | **Fix:** `interaction-push` without `interaction-break`; crates push instead of break |
| Map minimap | partial | Fit vs coverage toggles; world-centered fit on small pads; player arrow present; marker/session replace spot-check only |
| Expanded map | partial | Overlay opens; 20²/40²; pan/zoom not fully exercised |
| Session replace / switch | partial | All scenarios load after wait; five reload stress on lifecycle scenario not repeated |
| Desktop / tablet / mobile | partial | Desktop exercised; mobile metrics override attempted; tablet not isolated |
| Death / respawn | partial | Hazard scenario loads; Kill/Respawn dev controls present; lethal tile loop not replayed |

## Per-scenario manual status

### Baseline (15)

| ID | Manual |
|----|--------|
| movement-flat-rolling | partial |
| movement-rapid-turns | partial |
| movement-bridge | partial |
| movement-gap | partial |
| jumping-steps | partial |
| gravity-ledge | partial |
| gravity-void-recovery | partial |
| input-keyboard | partial |
| input-gamepad | blocked_hardware |
| water-swim | partial |
| terrain-hills | partial |
| performance-metrics-hud | partial |
| voxel-million-storage | partial |
| objectives-reach-destination | partial |
| hazards-floor-tile | partial |

### Expansion (21)

| ID | Manual |
|----|--------|
| lifecycle-session-replace | partial |
| interaction-place-platform | partial |
| interaction-excavation | partial |
| interaction-push-pull | partial |
| interaction-bridge-build | partial |
| interaction-trail-clear | partial |
| objects-switches-doors | partial |
| objects-pressure-plates | partial |
| objects-moving-platforms | partial |
| objects-elevator | partial |
| objects-collectibles | partial |
| physics-surface-friction | partial |
| physics-gravity-zones | partial |
| physics-water-currents | partial |
| physics-destructible-support | partial |
| physics-falling-hazards | partial |
| terrain-cave-traverse | partial |
| entities-pathfinding | partial |
| world-chunk-streaming | partial |
| world-edit-persistence | partial |
| challenge-environmental-integration | partial |

**Controls:** move WASD/touch; **E** = use / break / push-pull; **F** = place wood (when capability allows); Shift+E = pull crate when push enabled.

See `docs/lab-capability-matrix.md` for module ownership and limitations.