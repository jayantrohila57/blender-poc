import type { Metadata } from "next"
import { LabPageClient } from "@/app/playground/lab-page-client"

export const metadata: Metadata = {
  title: "Playground",
}

export default function LabPage() {
  return <LabPageClient />
}
