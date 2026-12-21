# Game runtime

Authoritative simulation uses a single attached `WorldGameSession`:

1. `SceneGameCanvas` → `SceneWorldRig` attaches the session and registers `gameplayRegisterWorldHooks` (including abilities bind on replace).
2. Volume replacement via `worldAttemptAtomicSessionReplacement` (Lab scenarios, environment generation, or Game Prototype publish).
3. `LabViewport` / `MapManagerProvider` / `GameplayPlayerHud` / `InteractionsKeyboardListener` / player physics share `usePlayerStore` and gameplay stores.

Game Prototype entry: `gamePrototypePublishSession` → procedural `environmentGenerateVolumeSync` → integration markers → session replace → `gamePrototypeInstallGameplay`.