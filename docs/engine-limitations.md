# Engine limitations

- **Swim immersion** — upright two-column approximation during rolls; no separate water collision mesh.
- **GPU timing** — `gpuMs` in metrics is null until WebGL timer query is wired through `@workspace/three`.
- **Gameplay death** — health can reach zero and emit `objective.failed`; full death UI and auto-respawn are not implemented.
- **Chunk unload** — stored voxels can exist in unloaded chunks; gameplay treats them as air.
- **World editor** — JSON session documents support import/export; in-canvas editing is not shipped.
- **Automated tests** — none by design; validation is typecheck, Biome, build, and Lab playthroughs.
- **Scenario matrix** — registry lists more categories than runnable handlers; metadata tracks future work.