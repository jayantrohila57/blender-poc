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
import { Fragment, type ReactNode } from "react"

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
    <div className="flex flex-wrap items-start justify-between gap-3">
      <Breadcrumb className="min-w-0 flex-1">
        <BreadcrumbList>
          {segments.map((segment, index) => {
            const isLast = index === segments.length - 1
            return (
              <Fragment
                key={
                  segment.href
                    ? `${segment.href}:${segment.label}`
                    : segment.label
                }
              >
                <BreadcrumbItem>
                  {isLast || !segment.href ? (
                    <BreadcrumbPage className="truncate">
                      {segment.label}
                    </BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink
                      className="truncate"
                      render={<Link href={segment.href} />}
                    >
                      {segment.label}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {!isLast ? <BreadcrumbSeparator /> : null}
              </Fragment>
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
