/** Gameplay-registered physical actions that may consume resources (EP). */
export type PlayerResourceActionId = "jump" | "swimBurst"

export type PlayerResourceActionHandler = Readonly<{
  canStart: (actionId: PlayerResourceActionId) => boolean
  commitOnStart: (actionId: PlayerResourceActionId) => boolean
}>
