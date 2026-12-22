import { assetCaseById } from "@assets/registry"
import { notFound } from "next/navigation"
import { AssetCaseClient } from "./asset-case-client"

export default async function AssetCasePage({
  params,
}: Readonly<{ params: Promise<{ caseId: string }> }>) {
  const { caseId } = await params
  let decoded: string
  try {
    decoded = decodeURIComponent(caseId)
  } catch {
    notFound()
  }
  if (!assetCaseById(decoded)) notFound()
  return <AssetCaseClient caseId={decoded} />
}
