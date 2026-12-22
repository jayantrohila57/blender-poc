import { notFound } from "next/navigation"
import {
  type PlayerView,
  PlayerWorkspaceClient,
} from "../player-workspace-client"

export default async function PlayerWorkspacePage({
  params,
}: Readonly<{ params: Promise<{ view: string }> }>) {
  const { view } = await params
  if (view !== "movement" && view !== "abilities" && view !== "animations")
    notFound()
  return <PlayerWorkspaceClient view={view as PlayerView} />
}
