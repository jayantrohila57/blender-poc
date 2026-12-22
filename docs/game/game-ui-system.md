# Cube UI system

The Game app uses one scoped presentation palette in `apps/game/app/cube.css`. Core voxel materials, lighting and physics are independent of the presentation palette.

- **Cinematic screens** (landing, title, error): subdued evergreen surface, off-white lettering, consistent CTA, isometric decorative art. These remain dark for the intended game identity.
- **Settings**: the same color family and typography; the player's light/dark/system selection determines whether controls use the pale sage or dark evergreen variant. Use semantic shared UI tokens (`background`, `foreground`, `muted`, `primary`, `border`) rather than one-off colors.
- **Play**: full-screen world with shared `GamePlayHud` and `GameSceneMenu`; same overlay surfaces for registered levels and playable asset cases. Only functional controls are shown; technical diagnostics are opt-in in development.
- **Status**: HP rose, EP amber, MP muted teal; text and values identify each resource, not color alone.
- **Layout**: consistent edges, restrained spacing, readable focus states, responsive settings tabs; reserve space above touch controls for abilities and case information.
- New pages should use the same `cube-cinematic`, `cube-stage`, `cube-overlay`, `cube-action` and `cube-menu-item` styles, or semantic shared UI tokens. Do not replace production renderer/navigation with decorative art or introduce a new UI palette for a screen.
