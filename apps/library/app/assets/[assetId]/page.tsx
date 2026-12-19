import { redirect } from "next/navigation"

type LegacyAssetPageProps = Readonly<{
  params: Promise<{ assetId: string }>
}>

export default async function LegacyLibraryAssetPage({
  params,
}: LegacyAssetPageProps) {
  const { assetId } = await params
  redirect(`/asset/${assetId}`)
}
