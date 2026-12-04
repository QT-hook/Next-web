import "server-only"

import { readdir, readFile, realpath, stat } from "node:fs/promises"
import { join, relative, resolve, isAbsolute, sep } from "node:path"
import { cache } from "react"
import { parse } from "yaml"

import type { BlogMeta } from "@/lib/blog-types"

const root = resolve("content/blog")
const slugPattern = /^[\p{L}\p{N}][\p{L}\p{N}-]*$/u
const imageTypes: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
}

function string(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

async function inside(base: string, path: string) {
  const actual = await realpath(path)
  const diff = relative(base, actual)
  if (!diff || diff === ".." || diff.startsWith(`..${sep}`) || isAbsolute(diff))
    return null
  return actual
}

export const getBlogPosts = cache(async () => {
  const base = await realpath(root)
  const entries = await readdir(base, { withFileTypes: true })
  const candidates = new Map<string, { source: string; bundled: boolean }>()
  for (const entry of entries) {
    if (!entry.isFile()) continue
    const match = /^(.+)\.(md|mdx)$/.exec(entry.name)
    if (!match || !slugPattern.test(match[1])) continue
    if (!candidates.has(match[1]) || match[2] === "md")
      candidates.set(match[1], {
        source: join(base, entry.name),
        bundled: false,
      })
  }
  for (const entry of entries) {
    if (
      !entry.isDirectory() ||
      !slugPattern.test(entry.name) ||
      candidates.has(entry.name)
    )
      continue
    const files = await readdir(join(base, entry.name), { withFileTypes: true })
    const index = ["index.md", "index.mdx"].find((name) =>
      files.some((file) => file.isFile() && file.name === name)
    )
    if (index)
      candidates.set(entry.name, {
        source: join(base, entry.name, index),
        bundled: true,
      })
  }
  const posts = await Promise.all(
    Array.from(candidates, async ([slug, { source, bundled }]) => {
      try {
        const path = await inside(base, source)
        if (!path) return null
        const file = await stat(/* turbopackIgnore: true */ path)
        if (!file.isFile()) return null
        const raw = (
          await readFile(/* turbopackIgnore: true */ path, "utf8")
        ).replace(/\r\n/g, "\n")
        const front = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(raw)
        const body = front ? raw.slice(front[0].length) : raw
        let data: Record<string, unknown> = {}
        if (front) {
          try {
            const parsed: unknown = parse(front[1], { maxAliasCount: 0 })
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed))
              data = parsed as Record<string, unknown>
          } catch {
            /* A malformed header does not unpublish the article. */
          }
        }
        const plain = body
          .replace(/^#\s+.*$/gm, "")
          .replace(/```[\s\S]*?```/g, "")
          .replace(/!?(\[([^\]]*)\])\([^)]*\)/g, "$2")
          .replace(/[#*_`>]/g, "")
          .replace(/\s+/g, " ")
          .trim()
        const cjk =
          /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu
        const count = plain.match(cjk)?.length ?? 0
        const words =
          plain.replace(cjk, " ").match(/[\p{L}\p{N}]+/gu)?.length ?? 0
        const date = string(data.publishedAt)
        const cover = string(data.cover)
        const meta: BlogMeta = {
          slug,
          title: string(data.title) || /^#\s+(.+)$/m.exec(body)?.[1] || slug,
          summary:
            string(data.summary) || Array.from(plain).slice(0, 90).join(""),
          publishedAt:
            /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date))
              ? date
              : file.mtime.toISOString().slice(0, 10),
          category: string(data.category) || "未分类",
          tags: Array.isArray(data.tags)
            ? [...new Set(data.tags.map(string).filter(Boolean))]
            : [],
          icon: string(data.icon) || undefined,
          cover:
            /^\/blog\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|avif|gif|svg)$/i.test(
              cover
            )
              ? cover
              : undefined,
          featured: data.featured === true,
          readingMinutes: Math.max(1, Math.ceil(count / 400 + words / 220)),
        }
        return { meta, body, bundled }
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null
        throw error
      }
    })
  )
  return posts
    .filter((entry) => entry !== null)
    .sort(
      (a, b) =>
        b.meta.publishedAt.localeCompare(a.meta.publishedAt) ||
        a.meta.slug.localeCompare(b.meta.slug)
    )
})

export async function blogAsset(slug: string, parts: string[]) {
  if (
    !slugPattern.test(slug) ||
    !parts.length ||
    parts.some(
      (part) =>
        !part || part === "." || part === ".." || /[/\\\x00-\x1f]/.test(part)
    )
  )
    return null
  const extension =
    /\.([a-z]+)$/i.exec(parts.at(-1) ?? "")?.[1].toLowerCase() ?? ""
  if (!Object.hasOwn(imageTypes, extension)) return null
  try {
    const post = (await getBlogPosts()).find(
      (entry) => entry.meta.slug === slug && entry.bundled
    )
    if (!post) return null
    const directory = await inside(await realpath(root), join(root, slug))
    if (!directory) return null
    const path = await inside(
      directory,
      join(/* turbopackIgnore: true */ directory, ...parts)
    )
    if (!path || !(await stat(/* turbopackIgnore: true */ path)).isFile())
      return null
    return {
      body: new Uint8Array(await readFile(/* turbopackIgnore: true */ path)),
      type: imageTypes[extension],
    }
  } catch {
    return null
  }
}
