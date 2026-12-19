/** Scalar environmental exposure contract (no live weather simulation). */
export type EnvironmentExposureProperties = Readonly<{
  /** Normalized Celsius-ish scale: 0 = arctic, 0.5 = temperate, 1 = scorching. */
  temperature: number
  humidity: number
  wind: number
  precipitation: number
  /** Day/night and weather stacks reference these ids — visuals unchanged today. */
  dayNightCycleId: "standard" | "polar-day" | "cave-dark"
  weatherProfileId: "clear" | "overcast" | "storm" | "snow" | "fog"
}>
