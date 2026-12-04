"use client"

import { Focus, PanelLeftClose, PanelLeftOpen } from "lucide-react"
import Link from "next/link"
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"

import type { Heading } from "@/lib/markdown"

const query = "(min-width: 50rem)"
function subscribe(listener: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener("change", listener)
  return () => media.removeEventListener("change", listener)
}

const pages = [
  { title: "快速开始", href: "/docs" },
  { title: "主题设置", href: "/docs/theme" },
  { title: "内容发布", href: "/docs/publishing" },
]

export function Reader({
  title,
  href,
  headings,
  children,
}: {
  title: string
  href: string
  headings: Heading[]
  children: ReactNode
}) {
  const wide = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
  const [override, setOverride] = useState<{ wide: boolean; open: boolean }>()
  const [focus, setFocus] = useState(false)
  const [active, setActive] = useState("intro")
  const expanded = override?.wide === wide ? override.open : wide
  const reading = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = reading.current
    if (!container) return
    const sections = Array.from(
      container.querySelectorAll<HTMLElement>("[data-reading-section]")
    )
    function update() {
      if (!container) return
      const line = container.getBoundingClientRect().top + 55
      const atBottom =
        container.scrollTop > 0 &&
        container.scrollHeight - container.clientHeight - container.scrollTop <
          2
      const current = atBottom
        ? sections.at(-1)
        : sections
            .filter((section) => section.getBoundingClientRect().top <= line)
            .at(-1)
      for (const section of sections)
        section.toggleAttribute("data-active", section === current)
      setActive(current?.dataset.readingSection || "intro")
    }
    function syncHash() {
      try {
        const id = decodeURIComponent(location.hash.slice(1))
        const target = id && document.getElementById(id)
        if (target) target.scrollIntoView({ block: "start" })
      } catch {
        /* Ignore malformed fragment encoding. */
      }
      update()
    }
    container.addEventListener("scroll", update, { passive: true })
    window.addEventListener("hashchange", syncHash)
    const observer = new ResizeObserver(update)
    observer.observe(container)
    const frame = requestAnimationFrame(syncHash)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      container.removeEventListener("scroll", update)
      window.removeEventListener("hashchange", syncHash)
    }
  }, [])

  return (
    <div
      className="docs-shell site-card"
      data-expanded={expanded || undefined}
      data-focus={focus || undefined}
    >
      <aside id="docs-outline" className="docs-outline" inert={!expanded}>
        <nav aria-label="文档目录">
          <p className="mb-4 text-xs text-muted-foreground">文档目录</p>
          {pages.map((page) => (
            <div key={page.href}>
              <Link
                href={page.href}
                aria-current={href === page.href ? "page" : undefined}
                className="docs-outline-item"
              >
                {page.title}
              </Link>
              {href === page.href &&
                headings.map((heading) => (
                  <a
                    key={heading.id}
                    href={`#${heading.id}`}
                    className="docs-outline-item text-sm"
                    style={{
                      paddingInlineStart:
                        heading.depth === 2 ? "1.15rem" : "1.8rem",
                    }}
                    aria-current={
                      active === heading.id ? "location" : undefined
                    }
                  >
                    {heading.label}
                  </a>
                ))}
            </div>
          ))}
        </nav>
      </aside>
      <div className="docs-pane">
        <div className="docs-toolbar">
          <button
            type="button"
            className="site-icon-button"
            aria-controls="docs-outline"
            aria-expanded={expanded}
            aria-label={expanded ? "收起文档目录" : "展开文档目录"}
            onClick={() => setOverride({ wide, open: !expanded })}
          >
            {expanded ? (
              <PanelLeftClose aria-hidden />
            ) : (
              <PanelLeftOpen aria-hidden />
            )}
          </button>
          <div className="min-w-0 truncate">
            <Link href="/docs" className="text-muted-foreground">
              QT-Hook 手册
            </Link>{" "}
            <span aria-hidden>/</span> {title}
          </div>
          <button
            type="button"
            aria-pressed={focus}
            className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-md border bg-card px-2 py-1 text-sm aria-pressed:bg-accent"
            onClick={() => setFocus(!focus)}
          >
            <Focus className="size-4" aria-hidden /> 专注
          </button>
        </div>
        <div
          ref={reading}
          tabIndex={0}
          aria-label="文档正文"
          className="docs-scroll"
        >
          <article className="markdown docs-article">
            <section data-reading-section="intro">
              <h1>{title}</h1>
            </section>
            <div data-active-section={active}>{children}</div>
          </article>
        </div>
      </div>
    </div>
  )
}
