import type { LabScenarioCategory } from "@modules/lab/lab-scenario.types"
import type { LucideIcon } from "lucide-react"
import {
  ArrowUpIcon,
  BoxIcon,
  CameraIcon,
  FlagIcon,
  FootprintsIcon,
  GaugeIcon,
  HammerIcon,
  KeyboardIcon,
  MountainIcon,
  PackageIcon,
  PencilRulerIcon,
  RefreshCwIcon,
  SunIcon,
  TriangleAlertIcon,
  WavesIcon,
  WeightIcon,
} from "lucide-react"

export const LAB_SCENARIO_CATEGORY_ICON: Record<
  LabScenarioCategory,
  LucideIcon
> = {
  movement: FootprintsIcon,
  jumping: ArrowUpIcon,
  gravity: WeightIcon,
  input: KeyboardIcon,
  camera: CameraIcon,
  voxel: PackageIcon,
  terrain: MountainIcon,
  environment: SunIcon,
  water: WavesIcon,
  interaction: HammerIcon,
  hazards: TriangleAlertIcon,
  entities: BoxIcon,
  lighting: SunIcon,
  editor: PencilRulerIcon,
  objectives: FlagIcon,
  lifecycle: RefreshCwIcon,
  performance: GaugeIcon,
}
