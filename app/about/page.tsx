import { ArrowUpRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import { AboutSignature, TechStack } from "./_components/about-effects"
import { ContributionGrid } from "./_components/contribution-grid"
import avatar from "@/components/icons/avatar.png"
import { getContributions, githubUsername } from "@/lib/github-contributions"

export const metadata = { title: "关于" }
export const revalidate = 3600

export default async function AboutPage() {
  const calendar = await getContributions()
  const profile = `https://github.com/${encodeURIComponent(githubUsername)}`
  return (
    <div className="site-page content-page space-y-10">
      <section className="flex flex-col items-center justify-between gap-8 md:flex-row">
        <div className="w-full max-w-[38rem] min-w-0 space-y-4">
          <p className="font-mono text-xs tracking-[.18em] text-muted-foreground">
            ABOUT / QT-HOOK
          </p>
          <h1 className="sr-only">关于 QT-Hook</h1>
          <AboutSignature />
          <p className="text-lg text-muted-foreground">
            专注现代 Web 与底层工具链。
          </p>
          <ul className="flex flex-wrap gap-2">
            {["Ubuntu / Omarchy", "Rust", "Bun + Next.js", "shadcn"].map(
              (tag) => (
                <li key={tag} className="content-chip">
                  {tag}
                </li>
              )
            )}
          </ul>
        </div>
        <Image
          src={avatar}
          alt="QT-Hook 头像"
          preload
          sizes="(min-width:640px) 220px, 168px"
          className="size-42 shrink-0 rounded-full border object-cover sm:size-55"
        />
      </section>
      <section aria-labelledby="contributions-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="contributions-heading" className="text-2xl font-semibold">
            GitHub 贡献
          </h2>
          <p className="font-mono text-xs tracking-widest text-muted-foreground">
            GITHUB CONTRIBUTIONS
          </p>
        </div>
        <div className="site-card min-w-0 space-y-4 p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {calendar ? (
                <>
                  <strong className="text-foreground">
                    {calendar.total.toLocaleString("zh-CN")}
                  </strong>{" "}
                  次贡献 · 过去一年
                  {calendar.source === "snapshot" &&
                    ` · 快照${calendar.updatedAt ? ` ${calendar.updatedAt}` : ""}`}
                </>
              ) : (
                "暂无可显示的贡献数据"
              )}
            </p>
            <a
              href={profile}
              target="_blank"
              rel="noopener noreferrer"
              className="content-chip"
              aria-label="在新标签页打开 GitHub 主页"
            >
              GitHub <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </div>
          {calendar && (
            <>
              <ContributionGrid days={calendar.days} />
              <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                <p>每一次提交，都是一点进展。</p>
                <p
                  aria-label="贡献次数从少到多"
                  className="flex items-center gap-1"
                >
                  少{" "}
                  {[0, 1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      aria-hidden
                      data-level={level}
                      className="contribution-cell size-3"
                    />
                  ))}{" "}
                  多
                </p>
              </div>
            </>
          )}
        </div>
      </section>
      <section
        aria-labelledby="tech-stack-heading"
        className="min-w-0 space-y-5"
      >
        <h2
          id="tech-stack-heading"
          className="font-mono text-sm tracking-widest text-muted-foreground"
        >
          TECH STACK / 常用技术与生态
        </h2>
        <TechStack />
      </section>
      <footer className="flex flex-wrap justify-between gap-3 border-t pt-5 font-mono text-xs text-muted-foreground">
        <span>QT-Hook / ALWAYS BUILDING</span>
        <Link href="/" className="hover:text-foreground">
          返回首页 ↗
        </Link>
      </footer>
    </div>
  )
}
