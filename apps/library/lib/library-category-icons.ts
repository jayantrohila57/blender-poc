import type { LibraryCategorySlug } from "@assets/catalogue"
import {
  BoxesIcon,
  BoxIcon,
  Building2Icon,
  CloudSunIcon,
  DropletsIcon,
  FlameIcon,
  Gamepad2Icon,
  LayersIcon,
  LayoutPanelLeftIcon,
  LeafIcon,
  LightbulbIcon,
  type LucideIcon,
  MountainIcon,
  MusicIcon,
  PaletteIcon,
  PanelsTopLeftIcon,
  SparklesIcon,
  TypeIcon,
  UserIcon,
  WandSparklesIcon,
  WindIcon,
} from "lucide-react"

const LIBRARY_CATEGORY_ICON_BY_SLUG: Record<LibraryCategorySlug, LucideIcon> = {
  blocks: BoxIcon,
  materials: PaletteIcon,
  terrain: MountainIcon,
  vegetation: LeafIcon,
  structures: Building2Icon,
  environments: CloudSunIcon,
  player: UserIcon,
  entities: BoxesIcon,
  abilities: WandSparklesIcon,
  "elemental-effects": FlameIcon,
  animations: SparklesIcon,
  particles: DropletsIcon,
  lighting: LightbulbIcon,
  weather: WindIcon,
  textures: LayersIcon,
  audio: MusicIcon,
  "design-tokens": TypeIcon,
  "ui-components": PanelsTopLeftIcon,
  features: LayoutPanelLeftIcon,
  layouts: LayoutPanelLeftIcon,
  "game-hud": Gamepad2Icon,
}

export function libraryCategoryIcon(slug: LibraryCategorySlug): LucideIcon {
  return LIBRARY_CATEGORY_ICON_BY_SLUG[slug] ?? BoxIcon
}
