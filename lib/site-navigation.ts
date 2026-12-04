export const primaryLinks = [
  { href: "/", label: "首页" },
  { href: "/docs", label: "文档" },
  { href: "/blog", label: "博客" },
  { href: "/dashboard", label: "仪表盘" },
  { href: "/about", label: "关于" },
] as const

export const githubUrl = "https://github.com/QT-hook"
export const searchLinks = [
  ...primaryLinks,
  {
    href: "/docs/theme",
    label: "主题设置",
    keywords: "theme 明暗 浅色 深色 背景",
  },
  {
    href: "/docs/publishing",
    label: "内容发布",
    keywords: "Markdown 文档 博客",
  },
  { href: "/login", label: "登录", keywords: "login 账户" },
] as const

export function matchesPath(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`))
}

export function usesPill(pathname: string) {
  return ["/", "/blog", "/about"].some((href) => matchesPath(pathname, href))
}
