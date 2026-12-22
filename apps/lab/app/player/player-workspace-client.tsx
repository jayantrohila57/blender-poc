"use client"

import { GAME_CONTENT_REGISTRY } from "@assets/registry"
import { SHELL_INSET_MAIN_CLASS } from "@features/header"
import {
  LAB_PLAYER_ANIMATION_GROUPS,
  LAB_PLAYER_MOVEMENT_GROUPS,
} from "@modules/lab"
import { usePlayerStore } from "@modules/player"
import { Button } from "@workspace/ui/components/button"
import { SidebarInset } from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import dynamic from "next/dynamic"
import Link from "next/link"
import { LabShellLayout } from "@/components/lab-shell-layout"

const LabShell = dynamic(
  () => import("@modules/lab").then((module) => module.LabShell),
  { ssr: false }
)
const AbilitiesLabShell = dynamic(
  () => import("@modules/abilities").then((module) => module.AbilitiesLabShell),
  { ssr: false }
)
const LabInspectorPanel = dynamic(
  () =>
    import("@/components/lab-inspector-panel").then(
      (module) => module.LabInspectorPanel
    ),
  { ssr: false }
)

const views = [
  { id: "movement", label: "Movement" },
  { id: "abilities", label: "Abilities" },
  { id: "animations", label: "Animations" },
] as const

export type PlayerView = (typeof views)[number]["id"]

function PlayerAnimationInspector() {
  const phase = usePlayerStore((state) => state.motion.phase)
  const progress = usePlayerStore((state) => {
    const motion = state.motion
    return "tick" in motion && "ticks" in motion
      ? Math.round((motion.tick / Math.max(motion.ticks, 1)) * 100)
      : null
  })
  return (
    <section className="flex flex-col gap-2 border-b pb-3">
      <h2 className="text-sm font-semibold">Live motion animation</h2>
      <p className="text-muted-foreground text-xs">
        Move with the normal controls. The viewport uses production procedural
        cube transforms, not separate animation clips.
      </p>
      <div className="flex justify-between text-sm">
        <span>Motion phase</span>
        <strong className="capitalize">
          {GAME_CONTENT_REGISTRY.player.movements[phase].label}
        </strong>
      </div>
      <div className="flex justify-between text-sm">
        <span>Step progress</span>
        <span className="tabular-nums">
          {progress === null ? "—" : `${progress}%`}
        </span>
      </div>
      <p className="text-muted-foreground text-xs">
        Ability-specific visual effects, including a rendered shield, are not
        yet verified or implemented here.
      </p>
    </section>
  )
}

export function PlayerWorkspaceClient({
  view,
}: Readonly<{ view: PlayerView }>) {
  return (
    <LabShellLayout>
      <SidebarInset
        className={cn(SHELL_INSET_MAIN_CLASS, "flex min-h-0 min-w-0 flex-col")}
      >
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b p-3">
          <div>
            <h1 className="font-semibold">Player Lab</h1>
            <p className="text-muted-foreground text-xs">
              Test the production cube controller, abilities and poses.
            </p>
          </div>
          <nav aria-label="Player workspace" className="flex flex-wrap gap-1">
            {views.map((item) => (
              <Button
                key={item.id}
                size="sm"
                variant={view === item.id ? "default" : "outline"}
                render={
                  <Link
                    href={`/player/${item.id}`}
                    aria-current={view === item.id ? "page" : undefined}
                  />
                }
              >
                {item.label}
              </Button>
            ))}
          </nav>
        </header>
        <div className="flex min-h-0 flex-1 flex-col">
          {view === "abilities" ? (
            <AbilitiesLabShell />
          ) : (
            <LabShell
              key={view}
              scenarioGroups={
                view === "animations"
                  ? LAB_PLAYER_ANIMATION_GROUPS
                  : LAB_PLAYER_MOVEMENT_GROUPS
              }
              inspectorPanel={
                <>
                  {view === "animations" ? <PlayerAnimationInspector /> : null}
                  <LabInspectorPanel />
                </>
              }
            />
          )}
        </div>
      </SidebarInset>
    </LabShellLayout>
  )
}
