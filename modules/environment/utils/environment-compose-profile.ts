import type {
  EnvironmentComposeInput,
  EnvironmentProfileDefinition,
  GameEnvironmentTokens,
} from "@modules/environment/environment.types"
import { ENVIRONMENT_DAYTIME_DEFAULT } from "@modules/environment/environment-daytime-default.constants"
import { environmentReadGameTokensFromDocument } from "@modules/environment/utils/environment-read-game-tokens"

const ENVIRONMENT_PROFILE_BY_ID = {
  "daytime-default": ENVIRONMENT_DAYTIME_DEFAULT,
} as const satisfies Record<
  EnvironmentProfileDefinition["id"],
  EnvironmentProfileDefinition
>

export function environmentGetProfileDefinition(
  profileId: EnvironmentComposeInput["profileId"]
): EnvironmentProfileDefinition {
  return ENVIRONMENT_PROFILE_BY_ID[profileId]
}

/**
 * Resolve the active game environment. Reads composed `--game-*` tokens from the DOM.
 * Future modifiers (time, weather, season, biome) will layer CSS vars before this read.
 */
export function environmentResolveActiveTokens(
  input: EnvironmentComposeInput = { profileId: "daytime-default" }
): GameEnvironmentTokens {
  void environmentGetProfileDefinition(input.profileId)
  void input.modifierIds
  return environmentReadGameTokensFromDocument()
}
