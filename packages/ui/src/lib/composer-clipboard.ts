import type {
  ComposerPart,
  ComposerValue,
} from "@workspace/ui/lib/composer-document"

export const COMPOSER_CLIPBOARD_TYPE = "application/x-coss-composer"

function parseComposerMentionPart(
  part: Record<string, unknown>
): ComposerPart | null {
  if (
    (part.type !== "mention" && part.type !== "action") ||
    typeof part.id !== "string" ||
    typeof part.label !== "string" ||
    typeof part.trigger !== "string"
  ) {
    return null
  }

  return {
    type: part.type,
    id: part.id,
    label: part.label,
    trigger: part.trigger,
    ...(typeof part.kind === "string" ? { kind: part.kind } : {}),
    ...(typeof part.data === "string" ? { data: part.data } : {}),
    ...(typeof part.text === "string" ? { text: part.text } : {}),
  }
}

function parseComposerPart(part: unknown): ComposerPart | null {
  if (!part || typeof part !== "object") {
    return null
  }

  const record = part as Record<string, unknown>

  if (record.type === "text" && typeof record.text === "string") {
    return { type: "text", text: record.text }
  }

  return parseComposerMentionPart(record)
}

export function parseComposerClipboard(raw: string): ComposerValue | null {
  if (!raw || raw.length > 100_000) {
    return null
  }

  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value) || value.length > 1_000) {
      return null
    }

    const parts: ComposerPart[] = []
    for (const part of value) {
      const parsed = parseComposerPart(part)
      if (!parsed) {
        return null
      }
      parts.push(parsed)
    }

    return parts
  } catch {
    return null
  }
}
