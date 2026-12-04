import type { Metadata } from "next"
import { Geist_Mono, Inter } from "next/font/google"
import type { ReactNode } from "react"

import "./globals.css"
import { SiteHeader } from "@/components/layout/site-header"
import { ThemeBackground } from "@/components/layout/theme-background"
import { getBlogPosts } from "@/lib/blog-posts"
import { blogHref } from "@/lib/blog-types"
import { ThemeProvider } from "@/components/theme-provider"

const inter = Inter({ subsets: ["latin"], variable: "--site-font-sans" })
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--site-font-mono",
})

export const metadata: Metadata = {
  title: { default: "QT-Hook", template: "%s · QT-Hook" },
  description: "QT-Hook 的个人站点、技术文档与工作台。",
}

export default async function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  const posts = await getBlogPosts()
  const articleLinks = posts.map(({ meta }) => ({
    href: blogHref(meta.slug),
    label: meta.title,
    keywords: [meta.category, ...meta.tags].join(" "),
  }))

  return (
    <html
      lang="zh-CN"
      className={`${inter.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh antialiased">
        <ThemeProvider>
          <ThemeBackground />
          <div className="relative z-10 flex min-h-dvh flex-col">
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30 focus:rounded-lg focus:bg-primary focus:p-3 focus:text-primary-foreground"
            >
              跳转到正文
            </a>
            <SiteHeader articleLinks={articleLinks} />
            <main id="main" tabIndex={-1} className="flex-1">
              {children}
            </main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
