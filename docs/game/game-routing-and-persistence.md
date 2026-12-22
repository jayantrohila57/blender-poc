# Cube — routing, game lifecycle and offline saves

**Status:** First persistent adventure loop implemented on 2026-12-22. Title, New Game, Continue, Load Game, portable backups, checkpoint save/restore, local gameplay display preferences and camera zoom now use the browser's Dexie-backed IndexedDB. The playable adventure currently uses the registered sandbox fixture; authored story regions and incremental chunk saves remain planned.

## Player routes

| Route | Purpose |
| --- | --- |
| `/` | Public landing page with Launch Game; no game session is mounted. |
| `/game` | Minimal title screen. New Game, Continue (only when a valid save exists), Load Game, Settings. |
| `/game/new` | Create a new adventure/save slot, with an explicit overwrite confirmation if ever needed. A default new slot requires no character customization. |
| `/game/saves` | Select, resume or manage local save slots. Display name, region, progress and last played time. |
| `/game/play/[saveId]` | The single full-screen gameplay route. The save identifies the adventure and its current region; regional travel replaces the world within this mounted route. |
| `/game/settings` | Global controls, display and audio preferences; return to title. Also available as a pause overlay while playing. |

Pause, inventory, map, tutorials, dialogue, ability unlocks, death/respawn and level completion are **in-game states/overlays, not new page routes**. No URL churn or canvas remount during a jump, pause or regional transition. Use a shared typed navigation registry for route builders. Existing `/game/levels/[levelId]` and `/game/asset-case/[caseId]` are developer fixtures; keep accessible in development only, outside the player-facing navigation.

```text
landing → game title → new / saves → load save → play/saveId → pause / checkpoint / region transition
         ↑                             │
         └────── save and return ──────┘
```

## Lifecycle ownership

One adventure controller manages the asynchronous state machine:

```text
boot → title → creating | loading → playing ↔ paused
                       ↘ loadError → title
playing → saving → playing
playing → dying → respawning → playing
playing → regionTransition → playing
playing/paused → saving → title
```

Saving is an orthogonal status while playing: keep the simulation running for safe asynchronous saves; capture a consistent snapshot on the main thread and commit it separately. Pause stops simulation timers and input, not just key events. Region transition, restore and respawn gate player control until the authoritative world session, colliders, player pose and gameplay state are ready. The UI only reads state and sends commands.

**Three distinct sources of data:**

- **Registry:** static content and rules—regions, assets, movement, abilities, attributes. Stable IDs, immutable defaults, content version. Never store static definitions in every save.
- **Zustand:** live player, world, scene, input, attributes and session state. Existing domain stores remain authoritative while running. No disk write per frame. No redundant global game store containing copies of each domain store.
- **IndexedDB:** durable adventure progress, edits, metadata and preferences. Load validated snapshots into production stores. Storage is not the physics engine.

## Persistence library

Select [Dexie.js](https://dexie.org/docs/Tutorial/Design) as a typed IndexedDB adapter. It supports versioned schemas and upgrades, rich indexed tables, transactions and efficient [bulk operations](https://dexie.org/docs/Table/Table.bulkPut%28%29). The smaller [idb](https://github.com/jakearchibald/idb) library is a good thin wrapper, but would require more explicit schema, migration and query boilerplate for multiple save slots and chunks. Do not introduce a server database or cloud sync for this local single-player milestone.

Keep the adapter generic in `packages/indexed-db` or an equivalent storage wrapper; game-domain save types, schema and orchestration belong in a new `modules/save` facade and adventure lifecycle in `modules/game` (or the existing game-prototype/session spine consolidated with it). React/Next.js routes only compose these modules. Initialize the DB on the client, never at server render.

## IndexedDB schema (Cube, schema v1)

The current database implements `saves`, `snapshots` and `settings`; `regions` and `chunks` below describe a future scale-up migration, not competing live stores.

| Table | Key / indexes | Contents |
| --- | --- | --- |
| `saves` | `id`, `updatedAt`, `lastPlayedAt` | Save name, created/updated timestamps, current region ID, seed, content/save format versions, active snapshot ID, completion summary |
| `snapshots` | `[saveId+snapshotId]`, `saveId` | Validated player progression/attributes, ability unlocks/equipment, inventory, objectives, discoveries, checkpoint, current region/position and metadata |
| `regions` | `[saveId+regionId]`, `saveId` | World metadata: bounds, seed, base content version, persisted revision, spawn |
| `chunks` | `[saveId+regionId+chunkKey]`, `[saveId+regionId]` | Persisted voxel chunk data or edit delta, revision, deletion tombstone when required |
| `settings` | `key` | Audio, display, controls, accessibility, optional recent save ID |

Start with the existing versioned world document serializer for a small first region. Persist its snapshot as a structured record; when chunked edits are wired, use the indexed chunk table and store only dirty chunks, not the entire million-cell world on every save. Keep this migration explicit; never maintain conflicting full-world and chunk sources of truth.

Use a single Dexie transaction for related snapshot/region/chunk updates and the save's active snapshot pointer. Retain at least the previous valid checkpoint until the new transaction succeeds. Store document schema version separately from database schema version. Validate IDs, finite ranges, coordinates and content versions with the existing codecs expanded as necessary; never silently overwrite a corrupted or newer-version save.

Reuse:
- `worldSerializeSessionDocument` / `worldDeserializeSessionDocument` (world).
- `gameplaySerializePlayerStateDocument` / `gameplayRestorePlayerStateDocument` (attributes and progression).
- `abilitySerializeSessionDocument` / `abilityRestoreSessionDocument` (unlocks and equipment).
- Add missing durable checkpoint/position, objective progress, inventory and regional metadata contracts. Do not persist transient physics references, React state, WebGL resources, event logs, or wall-clock cooldowns as live objects.

## Save manager API

```ts
listSaves(): Promise<SaveSummary[]>
createSave(options: NewAdventureOptions): Promise<SaveSummary>
loadSave(saveId: string): Promise<ValidatedAdventureSnapshot>
saveCheckpoint(saveId: string, snapshot: AdventureSnapshot): Promise<void>
renameSave(saveId: string, name: string): Promise<void>
deleteSave(saveId: string): Promise<void> // confirmed by player
exportSave(saveId: string): Promise<Blob>
importSave(file: File): Promise<SaveSummary>
```

- Autosave at checkpoint, meaningful progression, region transition and safe debounced dirty edits (not frame updates). Manual save-and-exit awaits the commit before showing title. A periodic checkpoint save provides recovery; do not rely solely on page unload.
- On continue: read the manifest, validate all required documents, apply the registered level rules, replace the world atomically, restore typed stores **after** world-reset hooks, reset transient motion/cooldowns, place the cube at a validated stable location and unblock input only after the scene/colliders are ready.
- On failure: show a friendly retry/recovery message, offer the previous verified checkpoint or export; do not delete/replace user data automatically. Disable Continue when no valid save exists. Treat unknown save IDs as a recoverable redirect to the load screen.
- Serialize concurrent writes per save; prevent two tabs overwriting each other's active adventure. Use a per-save Web Lock where supported, with a clear read-only/close-other-tab fallback and revision checks in the save transaction.
- Use browser storage estimates and optionally request persistent storage when the player has made progress. Local data is origin/browser scoped and can be cleared by the user or browser; offer export/import backup. Offline-first saving does not itself guarantee the application bundle is cached for offline reload.

## Implementation checkpoint

- Save slots have an active and previous checkpoint pointer, atomic revision-checked writes, validated backup import/export and safe deletion. The first save is created after a settled player pose. Each checkpoint captures the existing world document, player progression/attributes, equipped/unlocked abilities, stable pose, checkpoint, objectives and resource counts. Temporary modifiers and status instances are intentionally cleared on restore.
- Autosave captures dirty stable state periodically and after major progression events. Save-and-return waits for the durable write. Web Locks prevent concurrent play where supported; revision checks reject conflicting writes otherwise.
- Current camera and HUD preferences persist through IndexedDB, while the pre-existing keybinding and theme preference mechanisms remain unchanged until their migration. A small world snapshot is written as a structured document, not a giant per-frame JSON copy.
- Browser verification covered save/reload restoring a changed voxel and player tile, independent slots, export/import, rename, HUD preference reload, previous-checkpoint recovery from deliberately corrupted test data, confirmed deletion and multi-tab exclusion.

## Implementation sequence

1. Add typed route registry and title/new/continue/load navigation; preserve developer fixtures without exposing them to regular players.
2. Add Dexie adapter and save schema; implement create/list/read/delete/rename, error handling and migration.
3. Connect current Game runtime to validated load/restore and save at checkpoint; test reload and return to title.
4. Wire the authored first region, autosave and dirty-chunk support; test quota/write errors, invalid documents, recovery and multi-tab conflicts.
5. Add minimal title, pause, recovery and completion screens; keep diagnostic UI development-only.

Acceptance: a new player can open the title screen, start a fresh adventure, move, change world state, reach a checkpoint, save and exit, refresh the page, resume exactly the saved progression and valid world state, then start another save without overwriting the first. No server, account or network is required to read or write saves.
