import type { ShowcaseWeatherId } from "../contracts/showcase.types"

export type ShowcaseWeatherPreset = Readonly<{
  id: ShowcaseWeatherId
  label: string
}>

export const SHOWCASE_WEATHER_PRESETS: Readonly<
  Record<ShowcaseWeatherId, ShowcaseWeatherPreset>
> = {
  clear: { id: "clear", label: "Clear" },
}
