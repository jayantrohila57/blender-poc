import { playerApplySpawnRecoveryIfNeeded } from "@modules/player/utils/player-apply-spawn-recovery"
import { playerResetForWorldSession } from "@modules/player/utils/player-reset-for-world-session"
import { worldPeekGameSession } from "@modules/world/utils/world-game-session"
import { worldRegisterSessionBeforeReplace } from "@modules/world/utils/world-session-replacement-hooks"
import { worldRegisterVolumeSyncListener } from "@modules/world/utils/world-volume-sync-listeners"

let unregisterBeforeReplace: (() => void) | null = null
let unregisterVolumeSync: (() => void) | null = null

export function playerBindWorldSessionHooks(): () => void {
  if (unregisterBeforeReplace) {
    return () => {}
  }

  unregisterBeforeReplace = worldRegisterSessionBeforeReplace(() => {
    playerResetForWorldSession()
  })

  unregisterVolumeSync = worldRegisterVolumeSyncListener(() => {
    const session = worldPeekGameSession()
    if (session) {
      playerApplySpawnRecoveryIfNeeded(session)
    }
  })

  return () => {
    unregisterBeforeReplace?.()
    unregisterBeforeReplace = null
    unregisterVolumeSync?.()
    unregisterVolumeSync = null
  }
}
