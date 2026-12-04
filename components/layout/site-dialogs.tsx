"use client"

import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog"
import { ChevronRight, Menu, Search, X } from "lucide-react"
import Link from "next/link"
import { useEffect, useId, useState, type ReactNode } from "react"

import { searchLinks } from "@/lib/site-navigation"

type SearchEntry = { href: string; label: string; keywords?: string }

export function SearchDialog({
  blocked,
  articleLinks,
}: {
  blocked: boolean
  articleLinks: SearchEntry[]
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [fresh, setFresh] = useState<SearchEntry[] | null>(null)
  const inputId = useId()
  const words = query.trim().toLowerCase().split(/\s+/)
  const results = [...searchLinks, ...(fresh ?? articleLinks)].filter(
    (entry) => {
      const keywords = "keywords" in entry ? entry.keywords : ""
      const text = `${entry.label} ${entry.href} ${keywords}`
      return words.every((word) => text.includes(word))
    }
  )

  function closeSearch() {
    setOpen(false)
    setQuery("")
  }

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    fetch("/api/blog-search", { cache: "no-store", signal: controller.signal })
      .then((response) =>
        response.ok ? (response.json() as Promise<SearchEntry[]>) : null
      )
      .then((entries) => {
        if (entries && !controller.signal.aborted) setFresh(entries)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [open])

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (
        blocked ||
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.altKey ||
        event.shiftKey ||
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== "k"
      )
        return

      event.preventDefault()
      setOpen(true)
    }

    window.addEventListener("keydown", handleShortcut)
    return () => window.removeEventListener("keydown", handleShortcut)
  }, [blocked])

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) closeSearch()
      }}
    >
      <DialogTrigger
        className="site-icon-button site-search-trigger"
        aria-label="站内搜索"
        aria-keyshortcuts="Control+K Meta+K"
      >
        <Search aria-hidden />
        <span className="site-search-label">
          搜索 <kbd>Ctrl / ⌘ K</kbd>
        </span>
      </DialogTrigger>
      <DialogBackdrop className="site-overlay" />
      <DialogContent
        className="site-search-dialog"
        initialFocus={() => document.getElementById(inputId)}
      >
        <div className="flex items-center justify-between gap-3">
          <DialogTitle className="font-semibold">站内搜索</DialogTitle>
          <DialogClose className="site-icon-button" aria-label="关闭搜索">
            <X aria-hidden />
          </DialogClose>
        </div>
        <label htmlFor={inputId} className="sr-only">
          搜索站点入口
        </label>
        <input
          id={inputId}
          type="search"
          className="site-search-input"
          placeholder="搜索页面、文章或标签…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <p className="sr-only" role="status">
          {results.length} 项结果
        </p>
        {results.length ? (
          <ul className="site-search-results">
            {results.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  onNavigate={closeSearch}
                  className="site-result-link"
                >
                  <span>{label}</span>
                  <span className="text-xs text-muted-foreground">{href}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-5 text-sm text-muted-foreground">
            没有匹配的站点入口。
          </p>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function MobileNavigation({
  open,
  onOpenChange,
  children,
  actions,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
  actions: ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger
        data-menu-trigger
        className="site-icon-button"
        aria-label="打开导航"
      >
        <Menu aria-hidden />
      </DialogTrigger>
      <DialogBackdrop className="site-overlay" />
      <DialogContent
        className="site-drawer"
        finalFocus={() =>
          document.querySelector<HTMLElement>(
            "[data-menu-trigger]:not([hidden])"
          ) ??
          document.querySelector<HTMLElement>("[data-brand-link]") ??
          undefined
        }
      >
        <div className="site-drawer-inner">
          <div className="flex items-center justify-between border-b border-sidebar-border pb-4">
            <DialogTitle className="font-semibold">站点导航</DialogTitle>
            <DialogClose className="site-icon-button" aria-label="关闭导航">
              <X aria-hidden />
            </DialogClose>
          </div>
          {children}
          <div className="mt-auto flex flex-col gap-2 border-t border-sidebar-border pt-4">
            {actions}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function DrawerLink({
  href,
  label,
  current,
  onNavigate,
}: {
  href: string
  label: string
  current?: "page" | "location"
  onNavigate: () => void
}) {
  return (
    <Link
      href={href}
      aria-current={current}
      onNavigate={onNavigate}
      className="site-drawer-link"
    >
      {label}
      <ChevronRight aria-hidden className="size-4" />
    </Link>
  )
}
