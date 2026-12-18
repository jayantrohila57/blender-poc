import { ENVIRONMENT_DAYTIME_DEFAULT_CSS } from "@modules/environment/environment-daytime-default.constants"

export function environmentApplyGameCssVars(
  target: HTMLElement,
  variables: Record<string, string> = ENVIRONMENT_DAYTIME_DEFAULT_CSS
): void {
  for (const [name, value] of Object.entries(variables)) {
    target.style.setProperty(name, value)
  }
}
