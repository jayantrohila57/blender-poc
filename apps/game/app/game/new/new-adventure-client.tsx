"use client"
import { gameCreateSave, gameListSaves } from "@modules/save"
import { ArrowRightIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { type FormEvent, useEffect, useState } from "react"
import { GameMenuPage } from "@/components/game-menu-page"
import { GAME_ROUTES } from "@/lib/game-routes"

export function NewAdventureClient() {
  const [name, setName] = useState("My adventure")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  useEffect(() => {
    let cancelled = false
    void gameListSaves()
      .then((items) => {
        if (!cancelled) setName(`Adventure ${items.length + 1}`)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      const save = await gameCreateSave(name, "awakening-cave")
      router.push(GAME_ROUTES.play(save.id))
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setBusy(false)
    }
  }
  return (
    <GameMenuPage
      title="New adventure"
      description="Awaken in an unknown cave, explore at your own pace and uncover your purpose. There is no time limit."
    >
      <form onSubmit={submit} className="flex max-w-md flex-col gap-5">
        <label htmlFor="adventure-name" className="text-sm font-medium">
          Adventure name
        </label>
        <input
          id="adventure-name"
          value={name}
          maxLength={48}
          required
          onChange={(e) => setName(e.target.value)}
          className="cube-overlay min-h-12 px-4 text-sm outline-none focus:ring-2 focus:ring-[var(--cube-muted)]"
        />
        <p className="text-xs text-[var(--cube-muted)]">
          Your adventure stays on this browser. You can export a backup from
          Load Game.
        </p>
        {error && (
          <p role="alert" className="text-sm text-[#e5a69c]">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy || !name.trim()}
          className="cube-action flex min-h-13 items-center justify-between gap-4 px-5 text-sm font-semibold disabled:opacity-60"
        >
          {busy ? "Creating…" : "Begin adventure"}
          <ArrowRightIcon className="size-4" />
        </button>
      </form>
    </GameMenuPage>
  )
}
