"use client"

import { useEffect, useState } from "react"

import type { Heading } from "@/lib/markdown"

export function ArticleOutline({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState("")

  useEffect(() => {
    const elements = headings.flatMap(({ id }) => {
      const node = document.getElementById(id)
      return node ? [node] : []
    })
    let frame = 0
    function update() {
      const headerBottom =
        document.querySelector(".site-header")?.getBoundingClientRect()
          .bottom ?? 0
      const current = elements
        .filter((node) => node.getBoundingClientRect().top <= headerBottom + 48)
        .at(-1)
      setActive(current?.id ?? "")
    }
    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    schedule()
    return () => {
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      cancelAnimationFrame(frame)
    }
  }, [headings])

  return (
    <nav aria-label="文章目录" className="space-y-2">
      <p className="text-sm font-semibold">本页目录</p>
      {headings.map(({ id, label, depth }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={active === id ? "location" : undefined}
          className="block text-sm text-muted-foreground hover:text-foreground aria-current:font-semibold aria-current:text-foreground"
          style={{ paddingInlineStart: depth > 2 ? "0.7rem" : undefined }}
        >
          {label}
        </a>
      ))}
      <a
        href="#article-top"
        className="block pt-2 text-xs text-muted-foreground"
      >
        ↑ 回到顶部
      </a>
    </nav>
  )
}
