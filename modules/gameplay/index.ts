export { GameplayInspector } from "@modules/gameplay/components/gameplay-inspector"
export { GameplayPlayerAttributesInspector } from "@modules/gameplay/components/gameplay-player-attributes-inspector"
export { GameplayPlayerHud } from "@modules/gameplay/components/gameplay-player-hud"
export {
  GAMEPLAY_EVENT_LOG_CAPACITY,
  GAMEPLAY_FALL_DAMAGE_MIN_METERS,
  GAMEPLAY_FALL_DAMAGE_PER_METER,
  GAMEPLAY_HEALTH_DEFAULT,
} from "@modules/gameplay/gameplay.constants"
export type { GameplayElementId } from "@modules/gameplay/gameplay-element-id.types"
export {
  GAMEPLAY_ELEMENT_BY_ID,
  GAMEPLAY_ELEMENT_DEFINITIONS,
  gameplayCreateDefaultElementProgress,
} from "@modules/gameplay/gameplay-element-registry"
export type {
  GameplayEvent,
  GameplayEventKind,
  GameplayObjectiveDefinition,
  GameplayObjectiveState,
} from "@modules/gameplay/gameplay-event.types"
export {
  GAMEPLAY_ENERGY_ACTION_COSTS,
  GAMEPLAY_EP_DEFAULT_CURRENT,
  GAMEPLAY_EP_DEFAULT_MAX,
  GAMEPLAY_HP_DEFAULT_CURRENT,
  GAMEPLAY_HP_DEFAULT_MAX,
  GAMEPLAY_MP_DEFAULT_CURRENT,
  GAMEPLAY_MP_DEFAULT_MAX,
  GAMEPLAY_REGEN_DEFAULT,
  GAMEPLAY_SECONDARY_PROPERTIES_DEFAULT,
  GAMEPLAY_XP_LEVEL_THRESHOLDS,
} from "@modules/gameplay/gameplay-player-attributes.constants"
export type {
  GameplayAttributeModifier,
  GameplayLevelResourceDefaults,
  GameplayPlayerAttributesSnapshot,
  GameplayPlayerAttributesState,
  GameplaySecondaryProperties,
  GameplayStatusEffectInstance,
} from "@modules/gameplay/gameplay-player-attributes.types"
export type { GameplayScenarioAttributeProfile } from "@modules/gameplay/gameplay-scenario-attribute-profile.types"
export type { GameplayStatusEffectDefinition } from "@modules/gameplay/gameplay-status-effect-registry"
export { GAMEPLAY_STATUS_EFFECT_BY_ID } from "@modules/gameplay/gameplay-status-effect-registry"
export {
  gameplayPlayerAttributesReset,
  gameplaySetLevelResourceDefaults,
  useGameplayPlayerAttributes,
} from "@modules/gameplay/stores/gameplay-player-attributes-store"
export {
  type GameplayRuntimeState,
  useGameplayRuntime,
} from "@modules/gameplay/stores/gameplay-runtime-store"
export {
  gameplayDeathProgress,
  useGameplayDeathSequence,
} from "@modules/gameplay/utils/gameplay-death"
export {
  type GameplayDialogue,
  type GameplayEncounter,
  gameplayCompleteEncounter,
  gameplayEncounterDialogue,
  gameplayEncounterInRange,
  gameplayEncountersReset,
  useGameplayEncounters,
} from "@modules/gameplay/utils/gameplay-encounters"
export {
  gameplayPeekEvents,
  gameplayPublish,
  gameplaySubscribeEvents,
} from "@modules/gameplay/utils/gameplay-event-log"
export {
  type GameplayGroundFeature,
  gameplayGroundFeaturesReset,
  gameplayGroundFeatureTiles,
  useGameplayGroundFeatures,
} from "@modules/gameplay/utils/gameplay-ground-features"
export {
  gameplayLoadHazardStripScenario,
  gameplayLoadReachDestinationScenario,
} from "@modules/gameplay/utils/gameplay-load-objective-scenario"
export { gameplayInstallObjectives } from "@modules/gameplay/utils/gameplay-objectives"
export { gameplayObservePlayerFrame } from "@modules/gameplay/utils/gameplay-observe-player"
export {
  gameplayAttributesAddModifier,
  gameplayAttributesAddStatusEffect,
  gameplayAttributesApplyDamage,
  gameplayAttributesConsumeEnergy,
  gameplayAttributesConsumeMana,
  gameplayAttributesGrantSoulPoints,
  gameplayAttributesGrantXp,
  gameplayAttributesHeal,
  gameplayAttributesModifyElement,
  gameplayAttributesPeekSnapshot,
  gameplayAttributesRemoveModifier,
  gameplayAttributesRemoveStatusEffect,
  gameplayAttributesResetToDefaults,
  gameplayAttributesRestoreEnergy,
  gameplayAttributesRestoreMana,
  gameplayAttributesReviveAfterRespawn,
  gameplayAttributesSetPoolCurrent,
  gameplayAttributesSetPoolMax,
  gameplayAttributesSetPropertiesBase,
  gameplayAttributesSetRegen,
  gameplayAttributesSpendSoulPoints,
  gameplayAttributesSubscribe,
} from "@modules/gameplay/utils/gameplay-player-attributes-api"
export type { GameplayPlayerResetPolicy } from "@modules/gameplay/utils/gameplay-player-reset-policy"
export {
  gameplayConsumePlayerResetPolicy,
  gameplayQueuePlayerResetPolicy,
} from "@modules/gameplay/utils/gameplay-player-reset-policy"
export {
  gameplayAttributesCanPerformEnergyAction,
  gameplayAttributesCommitEnergyAction,
  gameplayTryConsumeEnergyForAction,
} from "@modules/gameplay/utils/gameplay-player-resource-actions"
export {
  GAMEPLAY_PLAYER_STATE_DOCUMENT_VERSION,
  type GameplayPlayerStateDocumentV1,
} from "@modules/gameplay/utils/gameplay-player-state-document.types"
export {
  gameplayDeserializePlayerStateDocument,
  gameplayRestorePlayerStateDocument,
  gameplaySerializePlayerStateDocument,
} from "@modules/gameplay/utils/gameplay-player-state-serialize"
export {
  type GameplayPickupDefinition,
  type GameplayPickupDocument,
  type GameplayPickupPlacement,
  gameplayPickupObserve,
  gameplayPickupSnapshot,
  gameplayPickupsReset,
  useGameplayPickups,
} from "@modules/gameplay/utils/gameplay-resource-pickups"
export {
  gameplayApplyScenarioAttributeProfile,
  gameplayClearScenarioAttributeSession,
  gameplayPeekActiveScenarioId,
} from "@modules/gameplay/utils/gameplay-scenario-attribute-session"
export { gameplayRegisterWorldHooks } from "@modules/gameplay/utils/gameplay-session-hooks"
