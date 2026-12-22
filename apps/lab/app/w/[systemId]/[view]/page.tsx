import {
  type LabSystemId,
  labScenarioGroupsForScope,
  labSystemById,
} from "@modules/lab"
import { notFound, redirect } from "next/navigation"

type LabWorkspacePageProps = Readonly<{
  params: Promise<{ systemId: string; view: string }>
}>

/** Previous workspace tabs now resolve to actual playable workspaces. */
export default async function LabWorkspacePage({
  params,
}: LabWorkspacePageProps) {
  const { systemId } = await params
  if (!labSystemById(systemId as LabSystemId)) notFound()
  if (systemId === "abilities") redirect("/player/abilities")
  if (systemId === "environment") redirect("/environment")
  if (systemId === "map") redirect("/map")
  if (labScenarioGroupsForScope(systemId).length > 0) {
    redirect(`/playground?system=${encodeURIComponent(systemId)}`)
  }
  redirect("/")
}
