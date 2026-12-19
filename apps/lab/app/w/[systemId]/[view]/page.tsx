import { LabWorkspacePageClient } from "@/app/w/lab-workspace-page-client"

type LabWorkspacePageProps = Readonly<{
  params: Promise<{ systemId: string; view: string }>
}>

export default async function LabWorkspacePage({
  params,
}: LabWorkspacePageProps) {
  const { systemId, view } = await params
  return <LabWorkspacePageClient systemId={systemId} view={view} />
}
