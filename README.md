# next-web

基于 Next.js App Router、TypeScript、Tailwind CSS v4 和 shadcn/ui 的 Web 项目。当前版本包含 QT-Hook 首页、全局主题与导航，以及文档阅读器、Markdown 博客和关于页。

## 本地开发

安装 Bun 和兼容项目依赖的 Node.js。开发环境要求见[项目开发规范](docs/project-standard.md#本地环境)。

```bash
bun install --frozen-lockfile
bun run dev
```

打开 [http://localhost:3000](http://localhost:3000)。点击顶栏的太阳或月亮切换主题，按 `Ctrl+K` 或 `⌘K` 打开站内搜索。

## 开发文档

- [内容页面规范](docs/content-pages.md)说明如何发布博客、维护文档和配置关于页数据。
- [主题与导航规范](docs/theme-and-navigation.md)记录当前实现、设计取舍和验收步骤。
- [项目开发规范](docs/project-standard.md)包含目录职责、路由与组件约定、主题与环境变量、验证命令及 Git 工作流。
- [AGENTS.md](AGENTS.md)包含开发代理需遵循的 Next.js 本地文档要求。
