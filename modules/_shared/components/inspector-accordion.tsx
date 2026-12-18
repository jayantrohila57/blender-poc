"use client"

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@workspace/ui/components/accordion"
import { cn } from "@workspace/ui/lib/utils"
import type { ReactNode } from "react"

export function InspectorAccordion({
  defaultOpen,
  children,
  className,
}: Readonly<{
  defaultOpen: string[]
  children: ReactNode
  className?: string
}>) {
  return (
    <Accordion
      className={cn("w-full min-w-0", className)}
      defaultValue={defaultOpen}
      multiple
    >
      {children}
    </Accordion>
  )
}

export function InspectorAccordionSection({
  value,
  title,
  triggerClassName,
  children,
}: Readonly<{
  value: string
  title: string
  triggerClassName?: string
  children: ReactNode
}>) {
  return (
    <AccordionItem value={value}>
      <AccordionTrigger
        className={cn(
          "text-foreground py-3 text-sm font-medium",
          triggerClassName
        )}
      >
        {title}
      </AccordionTrigger>
      <AccordionPanel className="text-foreground">
        <div className="flex flex-col gap-0">{children}</div>
      </AccordionPanel>
    </AccordionItem>
  )
}
