import { LibraryAssetPageClient } from "@/app/library-asset-page-client"

type LibraryAssetPageProps = Readonly<{
  params: Promise<{ assetId: string }>
}>

export default async function LibraryAssetPage({
  params,
}: LibraryAssetPageProps) {
  const { assetId } = await params
  return <LibraryAssetPageClient assetId={decodeURIComponent(assetId)} />
}
