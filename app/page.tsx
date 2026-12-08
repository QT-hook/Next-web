import { ArrowUpRight } from "lucide-react"
import Link from "next/link"

import { primaryLinks } from "@/lib/site-navigation"

import { HomeCarousel } from "./_components/home-carousel"

const summaries = {
  "/docs": "站点使用指南与技术文档",
  "/blog": "开发笔记与文章",
  "/dashboard": "工作台与运行状态",
  "/about": "个人资料与项目链接",
}

export default function Page() {
  return (
    <div className="site-page">
      <section className="flex min-h-[min(30rem,65dvh)] flex-col items-start justify-center gap-6 pb-10">
        <h1 className="text-[clamp(3.25rem,11vw,8.5rem)] leading-none font-semibold tracking-[-.075em]">
          QT-Hook
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          个人站点、技术文档与工作台。
        </p>
        <Link href="/docs" className="site-primary-button min-h-11">
          查看文档 <ArrowUpRight aria-hidden className="size-4" />
        </Link>
      </section>
      <HomeCarousel />
      <ul
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        aria-label="站点栏目"
      >
        {primaryLinks.map(
          ({ href, label }) =>
            href !== "/" && (
              <li key={href}>
                <Link
                  href={href}
                  className="site-card flex h-full flex-col gap-3 p-5 hover:border-foreground/40"
                >
                  <span className="flex items-center justify-between gap-2 font-medium">
                    {label} <ArrowUpRight aria-hidden className="size-4" />
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {summaries[href]}
                  </span>
                </Link>
              </li>
            )
        )}
      </ul>
    </div>
  )
}
