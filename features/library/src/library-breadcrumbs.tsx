"use client"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@workspace/ui/components/breadcrumb"
import Link from "next/link"
import type { ReactNode } from "react"

export type LibraryBreadcrumbSegment = Readonly<{
  label: string
  href?: string
}>

type LibraryBreadcrumbsProps = Readonly<{
  segments: readonly LibraryBreadcrumbSegment[]
  trailing?: ReactNode
}>

export function LibraryBreadcrumbs({
  segments,
  trailing,
}: LibraryBreadcrumbsProps) {
  if (segments.length === 0) return null

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Breadcrumb>
        <BreadcrumbList>
          {segments.map((segment, index) => {
            const isLast = index === segments.length - 1
            const segmentKey = segment.href ?? segment.label
            return (
              <span key={segmentKey} className="contents">
                <BreadcrumbItem>
                  {isLast || !segment.href ? (
                    <BreadcrumbPage>{segment.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink render={<Link href={segment.href} />}>
                      {segment.label}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {!isLast ? <BreadcrumbSeparator /> : null}
              </span>
            )
          })}
        </BreadcrumbList>
      </Breadcrumb>
      {trailing ? (
        <div className="flex shrink-0 items-center gap-2">{trailing}</div>
      ) : null}
    </div>
  )
}
