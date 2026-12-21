# Game session lifecycle

Game Prototype tracks UI lifecycle in `useGamePrototypeRuntime`:

`initializing` → `loading` → `playing` ↔ `paused` → `completed` | `failed`

World engine lifecycle is owned by `modules/world` session phases (canvas attach, lifecycle ready). Input is gated with `playerSetInputBlocked` during load, pause, and completion.

Restart calls `playerRequestRespawn` and `gamePrototypePublishSession` with the current configuration.