/** Standard mapped gamepad (Xbox / PlayStation / compatible HID). */
export const PLAYER_GAMEPAD_STANDARD = {
  /** W3C standard gamepad `mapping === "standard"`. */
  mappingId: "standard" as const,
  leftStickAxes: {
    x: 0,
    y: 1,
  },
  dpadButtons: {
    up: 12,
    down: 13,
    left: 14,
    right: 15,
  },
  /** Axis magnitude required to latch a stick direction. */
  stickEnterThreshold: 0.45,
  /** Release stick direction below this magnitude (hysteresis). */
  stickExitThreshold: 0.25,
} as const

export const PLAYER_GAMEPAD_POLL = {
  /** Prefer the first connected standard-mapped pad; otherwise first connected pad. */
  preferStandardMapping: true,
} as const
