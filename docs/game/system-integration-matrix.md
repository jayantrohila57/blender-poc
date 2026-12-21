# System integration matrix

| System | Module | Game Prototype |
| --- | --- | --- |
| World | `modules/world` | Session replace, bounds from environment config |
| Voxel | `modules/voxel` | Production blocks in generator + markers |
| Terrain / environment | `modules/environment` | `environmentGenerateVolumeSync` |
| Physics | `modules/physics` | Via `SceneWorldRig` |
| Player | `modules/player` | Roll, swim, input, HUD touch pad |
| Attributes | `modules/gameplay` | Regen, damage, pools |
| Abilities | `modules/abilities` | Lifecycle tick on Play; session bind in hooks |
| Interactions | `modules/interactions` | Keyboard listener in viewport |
| Resources / objectives | `modules/gameplay` | Reach destination objective |
| Map | `modules/map` | Minimap overlay |
| Scene | `modules/scene` | Canvas, metrics inspector |
| Events | `modules/gameplay` | Event log in gameplay inspector |