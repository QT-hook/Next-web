# 文档、博客与关于页维护指南

## 文档 `/docs`

阅读器参考设计图：工具条显示面包屑和专注按钮，左侧目录可折叠，正文在同一阅读舱内独立滚动。宽度低于 `50rem` 时默认收起目录；专注模式弱化其他段落，同时保持可读对比度。支持目录锚点和阅读位置高亮。

- 正文维护在 `content/docs/`，现有入口：`/docs`、`/docs/theme` 和 `/docs/publishing`。
- 新增文档时，加一个 Next.js 页面入口，并更新 `app/docs/_components/reader.tsx` 中的文档导航。构建时渲染正文。

## 博客 `/blog`

把 `.md` 文件放入 `content/blog/`，或建文章目录并加入 `index.md` 和 `images/`。URL 由文件名或目录名决定；名称可使用字母、数字和连字符。`.mdx` 扩展名也可读，但此站按 Markdown 处理，不执行 JSX 或导入语句。不要为同一个 slug 同时保留单文件和文件夹。

```yaml
---
title: 文章标题
summary: 卡片摘要
publishedAt: '2026-04-19'
category: Next.js
tags: [Markdown, TypeScript]
cover: /blog/covers/example.webp
icon: NextJS_Icon
featured: false
---
```

全部元数据可省略。标题回退到正文第一个顶层一级标题的纯文本，再回退到 slug。若正文第一个一级标题与页面标题重复，详情页只显示一次。自动摘要和阅读时长基于正文文本，不计入代码块。缺少有效的 `YYYY-MM-DD` 日期时回退到文件修改时间。

封面图放在 `public/blog/`，加载失败回退到技术图标或标题缩写。正文配图写 `![说明](./images/example.webp)`；随包资源路由仅发送允许的位图格式，且始终将真实路径限制在该文章目录内。请勿把草稿、私密文件或私有图片放入发布目录。

- 列表支持分类、标签、排序和精选置顶。`Ctrl+K` / `⌘K` 可立即搜索站点页面，弹层打开后会加载最新的文章标题、分类和标签。刷新失败时会保留上次成功加载的文章索引，并可重试。
- Markdown 在服务端渲染，支持 GFM 表格、Callout、正文目录和双主题代码高亮。围栏信息串支持 `tsx title="app/layout.tsx" {1,3-5}`，未知语言退回纯文本。原始 HTML 不执行。
- **持久盘运行**：让实例运行时使用同一份 `content/blog/`。列表、详情和搜索接口按请求扫描目录，复用未变化文件的元数据。正文只在生成或更新元数据以及渲染对应文章时读取。修改完成后重新打开页面或搜索即可生效。若 `content/blog/` 目录不存在，列表和搜索索引为空，文章与配图返回 404。写入时建议先生成新文件，再原子替换，避免读取到半写入内容。
- **不可变部署**：将 `content/blog/` 和 `public/blog/` 随新版本一起发布。动态路由的文件追踪已列出 `content/blog/`；若使用 standalone，需要同时按部署说明复制 `public/` 与 `.next/static/`。发布后检查列表、直达详情、文章图片和搜索。

## 关于 `/about`

使用已有头像和品牌 SVG。标题采用 React Bits StrokeText，技术栈采用 LogoLoop，系统启用减少动态效果时切成静态文字和链接。贡献日历使用 CSS Grid 与 UI SDK Tooltip，无图表依赖。窄屏默认定位到最近日期，键盘可用方向键、Home 和 End 在日期间移动。

- 通过 GitHub GraphQL 读取贡献，服务端支持现有 `GITHUB_TOKENS`（以逗号、分号、空白分隔）或 `GITHUB_TOKEN`，可用 `GITHUB_USERNAME` 指定账户，默认 `QT-hook`。只在服务端读取凭据。结果按小时重新验证。
- 可选离线快照：在 `data/github-contributions.json` 存放已核实的数据；字段为 `total`、`days`（元素含 `date`、`count`、`level`，level 为 0–4）和可选的 `updatedAt`。`days` 需按 `YYYY-MM-DD` 从早到晚逐日排列，零贡献日期也要保留。没有通过校验的 API 数据或快照时显示暂无数据，不填充虚构统计。

## 本地验收

```bash
bun run lint
bun run build
bun run typecheck
bun test
bun run start --hostname 127.0.0.1
# 另一终端：暂时创建并清理一篇测试文章
bash scripts/check-content.sh http://127.0.0.1:3000
```

在浏览器检查桌面和窄屏目录、文章过滤与搜索、文章锚点、代码复制、两种主题下的对比度，以及贡献日历的悬浮与键盘操作。
