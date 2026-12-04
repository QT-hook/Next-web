import { readFile } from "node:fs/promises"
import { resolve } from "node:path"

import { Reader } from "@/components/docs/reader"
import { renderMarkdown } from "@/lib/markdown"

export async function Document({
  id,
  title,
}: {
  id: "index" | "theme" | "publishing"
  title: string
}) {
  const source = await readFile(resolve("content/docs", `${id}.md`), "utf8")
  const { content, headings } = await renderMarkdown(source, { sections: true })
  return (
    <Reader
      title={title}
      href={id === "index" ? "/docs" : `/docs/${id}`}
      headings={headings}
    >
      {content}
    </Reader>
  )
}
