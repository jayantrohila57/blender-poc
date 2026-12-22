import { gameLevelById } from "@assets/registry"
import { notFound } from "next/navigation"
import { GameLevelClient } from "./game-level-client"

export default async function LevelPage({
  params,
}: Readonly<{ params: Promise<{ levelId: string }> }>) {
  const { levelId } = await params
  if (!gameLevelById(levelId)) notFound()
  return <GameLevelClient key={levelId} levelId={levelId} />
}
