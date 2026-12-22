"use client"

import type { ShowcaseDefinition, ShowcaseModeId } from "@assets/showcase"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"

type ShowcaseModeTabsProps = Readonly<{
  definition: ShowcaseDefinition
  mode: ShowcaseModeId
  onModeChange: (mode: ShowcaseModeId) => void
}>

export function ShowcaseModeTabs({
  definition,
  mode,
  onModeChange,
}: ShowcaseModeTabsProps) {
  return (
    <Tabs
      value={mode}
      onValueChange={(value) => onModeChange(value as ShowcaseModeId)}
    >
      <TabsList className="w-full max-w-3xl flex-wrap justify-start">
        {definition.modes.map((item) => (
          <TabsTrigger key={item.id} value={item.id}>
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
