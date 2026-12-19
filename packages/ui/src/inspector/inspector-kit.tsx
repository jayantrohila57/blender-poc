"use client"

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@workspace/ui/components/accordion"
import { Kbd } from "@workspace/ui/components/kbd"
import { Separator } from "@workspace/ui/components/separator"
import { cn } from "@workspace/ui/lib/utils"
import { Fragment, type ReactNode } from "react"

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

export type InspectorPropertyItem = Readonly<{
  label: string
  value: string
}>

export type InspectorPropertyKeyBinding = Readonly<{
  keys: string
  value: string
}>

const INSPECTOR_PROPERTY_ROW_CLASS =
  "grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 py-1 text-xs"

function InspectorPropertyValue({
  children,
}: Readonly<{
  children: string
}>) {
  return (
    <span className="text-foreground min-w-0 truncate text-end tabular-nums">
      {children}
    </span>
  )
}

export function InspectorPropertySeparator() {
  return (
    <Separator className="my-1.5" data-slot="inspector-property-separator" />
  )
}

export function InspectorPropertyAxisGroup({
  items,
}: Readonly<{
  items: readonly InspectorPropertyItem[]
}>) {
  return (
    <div
      className="flex w-full items-stretch text-xs"
      data-slot="inspector-property-axis-group"
    >
      {items.map((item, index) => (
        <Fragment key={item.label}>
          {index > 0 ? (
            <Separator
              className="mx-2 shrink-0 self-stretch"
              orientation="vertical"
            />
          ) : null}
          <div className="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-1 py-1">
            <span className="text-muted-foreground">{item.label}</span>
            <InspectorPropertyValue>{item.value}</InspectorPropertyValue>
          </div>
        </Fragment>
      ))}
    </div>
  )
}

export function InspectorPropertyGrid({
  items,
}: Readonly<{
  items: readonly InspectorPropertyItem[]
}>) {
  return (
    <div className="flex w-full flex-col" data-slot="inspector-property-grid">
      {items.map((item, index) => (
        <Fragment key={item.label}>
          {index > 0 ? <InspectorPropertySeparator /> : null}
          <div
            className={INSPECTOR_PROPERTY_ROW_CLASS}
            data-slot="inspector-property-row"
          >
            <span className="text-muted-foreground">{item.label}</span>
            <InspectorPropertyValue>{item.value}</InspectorPropertyValue>
          </div>
        </Fragment>
      ))}
    </div>
  )
}

export function InspectorPropertyRow({
  label,
  value,
}: Readonly<{
  label: string
  value: string
}>) {
  return <InspectorPropertyGrid items={[{ label, value }]} />
}

function InspectorPropertyKeyChips({
  keys,
}: Readonly<{
  keys: string
}>) {
  const keyParts = keys
    .split("/")
    .map((part) => part.trim())
    .filter((part) => part.length > 0)

  return (
    <div className="flex flex-wrap items-center gap-1">
      {keyParts.map((part, index) => (
        <span
          className="inline-flex items-center gap-1"
          key={`${keys}-${part}`}
        >
          {index > 0 ? (
            <span aria-hidden className="text-muted-foreground text-[10px]">
              /
            </span>
          ) : null}
          <Kbd>{part}</Kbd>
        </span>
      ))}
    </div>
  )
}

function inspectorPropertyChunkBindings(
  bindings: readonly InspectorPropertyKeyBinding[],
  columns: number
): InspectorPropertyKeyBinding[][] {
  const rows: InspectorPropertyKeyBinding[][] = []
  for (let index = 0; index < bindings.length; index += columns) {
    rows.push(bindings.slice(index, index + columns))
  }
  return rows
}

function InspectorPropertyKeyBindingCell({
  binding,
}: Readonly<{
  binding: InspectorPropertyKeyBinding
}>) {
  return (
    <div
      className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-1 py-1"
      data-slot="inspector-property-row"
    >
      <InspectorPropertyKeyChips keys={binding.keys} />
      <InspectorPropertyValue>{binding.value}</InspectorPropertyValue>
    </div>
  )
}

export function InspectorPropertyKeyBindingsGrid({
  bindings,
  columns = 2,
}: Readonly<{
  bindings: readonly InspectorPropertyKeyBinding[]
  columns?: 2
}>) {
  const rows = inspectorPropertyChunkBindings(bindings, columns)

  return (
    <div
      className="flex w-full flex-col text-xs"
      data-slot="inspector-property-key-bindings"
    >
      {rows.map((row, rowIndex) => (
        <Fragment key={row.map((binding) => binding.keys).join("|")}>
          {rowIndex > 0 ? <InspectorPropertySeparator /> : null}
          <div className="flex w-full items-stretch">
            {row.map((binding, columnIndex) => (
              <Fragment key={binding.keys}>
                {columnIndex > 0 ? (
                  <Separator
                    className="mx-2 shrink-0 self-stretch"
                    orientation="vertical"
                  />
                ) : null}
                <InspectorPropertyKeyBindingCell binding={binding} />
              </Fragment>
            ))}
          </div>
        </Fragment>
      ))}
    </div>
  )
}

export function InspectorPropertyBlock({
  label,
  children,
}: Readonly<{
  label: string
  children: ReactNode
}>) {
  return (
    <div
      className="flex w-full flex-col gap-1.5"
      data-slot="inspector-property-block"
    >
      <span className="text-muted-foreground text-xs">{label}</span>
      <Separator />
      {children}
    </div>
  )
}
