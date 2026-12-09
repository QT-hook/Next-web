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

import { Button } from "@/components/ui/button"
import { matchesSearch } from "@/lib/site-search"
import { searchLinks } from "@/lib/site-navigation"

type SearchEntry = { href: string; label: string; keywords?: string }

export function SearchDialog({ blocked }: { blocked: boolean }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [articles, setArticles] = useState<SearchEntry[] | null>(null)
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading"
  )
  const [attempt, setAttempt] = useState(0)
  const inputId = useId()
  const results = [...searchLinks, ...(articles ?? [])].filter((entry) =>
    matchesSearch(entry, query)
  )

  function openSearch() {
    if (open) return
    setStatus("loading")
    setOpen(true)
  }

  function closeSearch() {
    setOpen(false)
    setQuery("")
  }

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    fetch("/api/blog-search", { cache: "no-store", signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("文章索引请求失败")
        return response.json() as Promise<SearchEntry[]>
      })
      .then((entries) => {
        if (controller.signal.aborted) return
        setArticles(entries)
        setStatus("ready")
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("failed")
      })
    return () => controller.abort()
  }, [open, attempt])

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (
        blocked ||
        open ||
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
      setStatus("loading")
      setOpen(true)
    }

    window.addEventListener("keydown", handleShortcut)
    return () => window.removeEventListener("keydown", handleShortcut)
  }, [blocked, open])

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) openSearch()
        else closeSearch()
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
        <p
          role="status"
          className={
            status === "ready"
              ? "sr-only"
              : "mb-2 text-sm text-muted-foreground"
          }
        >
          {status === "loading"
            ? "正在加载文章索引…"
            : status === "failed"
              ? articles !== null
                ? "无法刷新文章索引，仍可搜索上次加载的文章。"
                : "无法加载文章索引，仍可搜索站点页面。"
              : `${results.length} 项结果`}
        </p>
        {status === "failed" && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mb-2"
            onClick={() => {
              document.getElementById(inputId)?.focus()
              setStatus("loading")
              setAttempt((value) => value + 1)
            }}
          >
            重试
          </Button>
        )}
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
        ) : status === "ready" ? (
          <p className="py-5 text-sm text-muted-foreground">没有匹配的结果。</p>
        ) : null}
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
