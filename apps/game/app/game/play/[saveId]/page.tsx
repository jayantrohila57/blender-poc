import { SavedAdventureClient } from "./saved-adventure-client"

export default async function PlayPage({
  params,
}: Readonly<{ params: Promise<{ saveId: string }> }>) {
  const { saveId } = await params
  return <SavedAdventureClient key={saveId} saveId={saveId} />
}
