"use client"

import {
  assetCaseBuildPlayable,
  assetCaseById,
  gameLibraryEntryById,
} from "@assets/registry"
import {
  usePlayerInputPreferences,
  usePlayerTouchPadVisible,
} from "@modules/player"
import {
  type PlayableAssetCaseChrome,
  useGameUiPreferences,
} from "@modules/shell"
import dynamic from "next/dynamic"
import { useCallback, useState } from "react"
import { GamePlayHud } from "@/components/game-play-hud"
import { GameSceneMenu } from "@/components/game-scene-menu"

const ShellPlayableAssetCase = dynamic(
  () =>
    import("@modules/shell").then((module) => module.ShellPlayableAssetCase),
  {
    ssr: false,
    loading: () => (
      <div className="cube-stage grid min-h-0 flex-1 place-items-center text-sm text-[var(--cube-muted)]">
        Preparing case…
      </div>
    ),
  }
)

function AssetCaseChrome({
  label,
  variant,
  chrome,
}: Readonly<{
  label: string
  variant: string
  chrome: PlayableAssetCaseChrome
}>) {
  const [inspect, setInspect] = useState(false)
  const showHud = useGameUiPreferences((s) => s.showResourceHud)
  const showHints = useGameUiPreferences((s) => s.showControlHints)
  const touchVisible = usePlayerTouchPadVisible()
  const touchPosition = usePlayerInputPreferences().touchPad.position
  return (
    <>
      {showHud && <GamePlayHud label={label} />}
      <GameSceneMenu
        onReset={chrome.reset}
        resetLabel="Reset case"
        diagnosticsOpen={inspect}
        onToggleDiagnostics={() => setInspect((v) => !v)}
      />
      <div
        className={`pointer-events-none absolute inset-x-0 z-20 flex flex-col items-center gap-2 px-4 ${touchVisible ? `bottom-60 sm:bottom-64 landscape:bottom-5 ${touchPosition === "right" ? "landscape:pr-64 landscape:pl-20" : "landscape:pr-20 landscape:pl-64"}` : "bottom-5"}`}
      >
        <div className="cube-overlay px-4 py-2 text-center">
          <p className="text-xs font-medium">
            {label} · {variant}
          </p>
          <p className="text-[10px] text-[var(--cube-muted)]" role="status">
            {chrome.status}
          </p>
        </div>
        {showHints && !touchVisible && (
          <p className="cube-overlay hidden px-3 py-1.5 text-xs text-[var(--cube-muted)] md:block">
            WASD / arrow keys to move · Space to jump
          </p>
        )}
      </div>
      {inspect && (
        <aside className="cube-overlay absolute top-20 right-4 z-40 w-[min(22rem,calc(100%-2rem))] p-4 text-sm">
          <h2 className="font-medium">Asset case</h2>
          <p className="mt-2 text-xs break-all text-[var(--cube-muted)]">
            {chrome.caseId}
          </p>
          <p className="mt-2 text-xs" data-case-player>
            Tile {chrome.tile.tileX}, {chrome.tile.tileZ} · {chrome.phase}
          </p>
          <button
            type="button"
            onClick={() => setInspect(false)}
            className="cube-menu-item mt-3 px-2 py-1.5 text-xs"
          >
            Close diagnostics
          </button>
        </aside>
      )}
    </>
  )
}

export function AssetCaseClient({ caseId }: Readonly<{ caseId: string }>) {
  const entry = assetCaseById(caseId)
  const build = useCallback(() => {
    if (!entry) throw new Error("Unknown asset case")
    return assetCaseBuildPlayable(entry)
  }, [entry])
  if (!entry) return null
  const label = gameLibraryEntryById(entry.assetId)?.title ?? entry.assetId
  return (
    <main className="cube-stage relative flex h-svh min-h-0 flex-1 flex-col overflow-hidden">
      <ShellPlayableAssetCase
        caseId={caseId}
        build={build}
        renderChrome={(chrome) => (
          <AssetCaseChrome
            label={label}
            variant={entry.label}
            chrome={chrome}
          />
        )}
      />
    </main>
  )
}
