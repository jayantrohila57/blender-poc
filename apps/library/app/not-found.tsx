import Link from "next/link"
export default function NotFound() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-muted-foreground mt-2 text-sm">
        This category or asset is unavailable.
      </p>
      <Link className="mt-4 inline-block text-sm underline" href="/browse">
        Browse assets
      </Link>
    </div>
  )
}
