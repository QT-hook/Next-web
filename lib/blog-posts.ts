import "server-only"

import { lstat, readdir, readFile, realpath, stat } from "node:fs/promises"
import { join, relative, resolve, isAbsolute, sep } from "node:path"
import { cache } from "react"
import { parse } from "yaml"

import { blogHref, type BlogMeta } from "@/lib/blog-types"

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

async function optional<T>(read: () => Promise<T>) {
  try {
    return await read()
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null
    throw error
  }
}

function entry(path: string) {
  return optional(() => lstat(/* turbopackIgnore: true */ path))
}

async function bundleSource(base: string, slug: string) {
  const directory = join(base, slug)
  if (!(await entry(directory))?.isDirectory()) return null
  for (const name of ["index.md", "index.mdx"]) {
    const source = join(/* turbopackIgnore: true */ directory, name)
    if ((await entry(source))?.isFile()) return source
  }
  return null
}

// Dynamic blog routes include content/blog explicitly in next.config.ts.
async function blogSources() {
  const base = await optional(() => realpath(root))
  if (!base) return []
  const entries = await optional(() =>
    readdir(/* turbopackIgnore: true */ base, { withFileTypes: true })
  )
  if (!entries) return []
  const candidates = new Map<string, { source: string; bundled: boolean }>()
  for (const entry of entries) {
    if (!entry.isFile()) continue
    const match = /^(.+)\.(md|mdx)$/.exec(entry.name)
    if (!match || !slugPattern.test(match[1])) continue
    if (!candidates.has(match[1]) || match[2] === "md")
      candidates.set(match[1], {
        source: join(/* turbopackIgnore: true */ base, entry.name),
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
    const source = await bundleSource(base, entry.name)
    if (source) candidates.set(entry.name, { source, bundled: true })
  }
  return Array.from(candidates, ([slug, candidate]) => ({
    slug,
    base,
    ...candidate,
  }))
}

async function inspectSource(base: string, source: string) {
  const path = await inside(base, source)
  if (!path) return null
  const file = await stat(/* turbopackIgnore: true */ path)
  return file.isFile() ? { path, file } : null
}

async function readPost(path: string, slug: string) {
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
  return {
    body,
    data,
    title: string(data.title) || /^#\s+(.+)$/m.exec(body)?.[1] || slug,
    category: string(data.category) || "未分类",
    tags: Array.isArray(data.tags)
      ? [...new Set(data.tags.map(string).filter(Boolean))]
      : [],
  }
}

function publishedDate(value: unknown, mtime: Date) {
  const date = string(value)
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const time = Date.parse(date)
    if (
      Number.isFinite(time) &&
      new Date(time).toISOString().slice(0, 10) === date
    )
      return date
  }
  return mtime.toISOString().slice(0, 10)
}

export const getBlogPosts = cache(async () => {
  const posts = await Promise.all(
    (await blogSources()).map(({ slug, base, source, bundled }) =>
      optional(async () => {
        const resolved = await inspectSource(base, source)
        if (!resolved) return null
        const { path, file } = resolved
        const { body, data, title, category, tags } = await readPost(path, slug)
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
        const cover = string(data.cover)
        const meta: BlogMeta = {
          slug,
          title,
          summary:
            string(data.summary) || Array.from(plain).slice(0, 90).join(""),
          publishedAt: publishedDate(data.publishedAt, file.mtime),
          category,
          tags,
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
      })
    )
  )
  return posts
    .filter((entry) => entry !== null)
    .sort(
      (a, b) =>
        b.meta.publishedAt.localeCompare(a.meta.publishedAt) ||
        a.meta.slug.localeCompare(b.meta.slug)
    )
})

type SearchEntry = { href: string; label: string; keywords: string }
type SearchCache = Map<
  string,
  { version: string; date: string; slug: string; entry: SearchEntry }
>
let searchCache: SearchCache = new Map()

// Rescan on every request to pick up additions and deletions; keep only metadata.
export const getBlogSearchEntries = cache(async () => {
  const previous = searchCache
  const next: SearchCache = new Map()
  const entries = await Promise.all(
    (await blogSources()).map(({ slug, base, source }) =>
      optional(async () => {
        const resolved = await inspectSource(base, source)
        if (!resolved) return null
        const { path, file } = resolved
        const version = [
          path,
          file.dev,
          file.ino,
          file.size,
          file.mtimeMs,
          file.ctimeMs,
        ].join("\0")
        const cached = previous.get(slug)
        if (cached?.version === version) {
          next.set(slug, cached)
          return cached
        }
        const { data, title, category, tags } = await readPost(path, slug)
        const indexed = {
          slug,
          version,
          date: publishedDate(data.publishedAt, file.mtime),
          entry: {
            href: blogHref(slug),
            label: title,
            keywords: [category, ...tags].join(" "),
          },
        }
        next.set(slug, indexed)
        return indexed
      })
    )
  )
  searchCache = next
  return entries
    .filter((entry) => entry !== null)
    .sort(
      (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug)
    )
    .map(({ entry }) => entry)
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
    const base = await realpath(root)
    // A standalone source takes precedence over a bundle with the same slug.
    if ((await entry(join(base, `${slug}.md`)))?.isFile()) return null
    if ((await entry(join(base, `${slug}.mdx`)))?.isFile()) return null
    const source = await bundleSource(base, slug)
    if (!source) return null
    const directory = await inside(base, join(base, slug))
    if (!directory || !(await inside(directory, source))) return null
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
