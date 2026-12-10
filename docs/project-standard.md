# next-web 项目开发规范

本文适用于本仓库的日常开发。依赖声明和执行命令以 [package.json](../package.json) 为准，实际依赖解析结果记录在 [bun.lock](../bun.lock)。当前仓库提供首页、栏目入口、全局导航、主题与图标资源。业务架构随实际功能逐步形成。

## 本地环境

- 使用 Bun 安装依赖并执行项目脚本。初次拉取及 CI 使用 `bun install --frozen-lockfile`。主动调整依赖时，用 Bun 更新并一并提交 `package.json` 和 `bun.lock`。
- 若工具链使用 Node.js，当前安装的 ESLint 对 Node.js 的要求为 `^20.19.0 || ^22.13.0 || >=24`，Next.js 的要求为 `>=20.9.0`。当前仓库未固定具体运行时版本。配置 CI 时，让本地和 CI 使用相同的 Bun 和 Node.js 版本。
- 执行 `bun run dev` 启动本地服务。涉及路由、渲染、缓存或构建行为时，查阅随当前 Next.js 安装的 `node_modules/next/dist/docs/`，并遵循根目录的 [AGENTS.md](../AGENTS.md)。

## 目录职责

| 位置 | 放置内容 |
| --- | --- |
| `app/` | App Router 路由、布局和全局样式。仅供单个路由使用的组件与辅助逻辑放在该路由旁，内容增多后可用 `_components/` 等私有目录组织。 |
| `components/ui/` | 跨页面复用的 UI 基础组件，例如现有的 `Button`。 |
| `components/` | 跨页面复用的组合组件和全局 Provider。项目专用图标放在现有的 `components/icons/`。 |
| `hooks/` | 跨模块复用的 React Hook。 |
| `lib/` | 跨模块复用的非 UI 工具。需要访问秘密或服务端资源的模块应保持在服务端依赖树内。 |
| `public/` | 需要通过公开 URL 直接访问的静态资源。 |
| `docs/` | 持续维护的项目规范和技术决策。 |

新建文件使用 `kebab-case`，React 组件用 `PascalCase`，Hook 函数以 `use` 开头。跨目录导入用 `@/`，同一路由或模块内的相邻文件可用相对路径。沿用 Next.js 的文件名约定，例如 `page.tsx`、`layout.tsx` 和 `route.ts`。

## 路由与 TypeScript

- 页面和布局默认保持为服务端组件。需要 React 状态、事件处理或浏览器 API 时，把 `"use client"` 放在承担交互的组件入口。跨边界传递 React 可序列化的 props。
- 页面负责组织数据与界面。仅在存在 HTTP 接口需求时新增 Route Handler。服务端组件可直接调用服务端模块来读取同一应用的数据。
- 新增外部输入时，在接收边界校验参数。有权限要求的读取和写入应在服务端验证身份与权限。
- 保持 TypeScript 严格模式。对未知输入用 `unknown` 并在使用前收窄类型。格式以 [.prettierrc](../.prettierrc) 为准，包含双引号、两空格缩进和省略语句结尾分号。

## UI、主题与可访问性

- UI 以 [components.json](../components.json) 配置的 shadcn/ui 和 UI SDK Rhea 为基础。优先组合本地组件，使用已有的 `variant` 和 `size`。若需要自定义触发器，按对应 UI SDK 组件的 API 使用 `render`。
- 新增组件前，可用 `bun run shadcn add <组件名> --dry-run` 查看改动。确认后用 `bun run shadcn add <组件名>` 将源码加入项目。检查生成文件、样式和锁文件的差异，尤其是本地已定制的同名组件。
- [app/globals.css](../app/globals.css) 管理 Tailwind CSS v4 和主题变量。业务组件使用 `bg-background`、`text-foreground`、`text-muted-foreground` 等语义类。条件样式使用 `cn`，新的基础组件变体可沿用 `Button` 的 `cva` 写法。
- [ThemeProvider](../components/theme-provider.tsx) 默认跟随系统主题，通过页面根元素的 class 切换。修改全局主题时，检查明暗模式、文字对比度和键盘焦点。全局主题和导航约定见[主题与导航规范](theme-and-navigation.md)。
- 通用图标优先用 Lucide，项目图标从 `components/icons/` 复用。纯图标按钮提供可访问名称，装饰图标对辅助技术隐藏。表单控件需要可关联的标签与错误提示。

## 环境变量与发布

- 当前起步页无需业务环境变量。新增变量时，机密值放在本地 `.env.local` 或部署环境的机密配置中。同步记录变量的用途、是否必填和生效阶段。若引入 `.env.example`，只填占位值，并为该文件添加精确的 Git 忽略例外。仓库目前忽略 `.env*`。
- `NEXT_PUBLIC_` 仅用于可公开的浏览器配置，直接引用的值会在构建时内联。密钥、数据库连接串和私有令牌只在服务端读取。
- 当前仓库没有部署流水线。发布前先运行生产构建，再用 `bun run start` 验证关键路由。构建时通过 `next/font` 获取 Inter 和 Geist Mono，由站点自行托管；中文字符使用系统回退。确定部署方式后，在仓库记录环境变量、部署入口和可回退的上一版本。

## 变更验证

| 命令 | 用途 |
| --- | --- |
| `bun run lint` | 运行 ESLint，检查代码规则。 |
| `bun run typecheck` | 生成 Next.js 类型，再运行 TypeScript 类型检查；无需预先构建。 |
| `bun test` | 运行搜索、Markdown 元数据和贡献日历的数据测试。 |
| `bash scripts/check-content.sh` | 对本地服务器运行博客内容冒烟测试，覆盖发布、更新和删除。 |
| `bun run format` | 用 Prettier 改写仓库匹配的 TypeScript 文件。限定到本次改动时可执行 `bun run prettier --write <文件路径>`。 |
| `bun run build` | 检查生产构建。路由、依赖、环境变量和构建配置改动后运行。 |
| `bun run start` | 在构建成功后启动生产模式，用于本地验证。 |

代码提交前运行 lint、类型检查及相关测试。界面改动至少走一遍受影响的用户操作，并检查适用的移动端、明暗主题和键盘交互。引入有明确回归风险的逻辑时，将对应的验证用例和运行方式随功能提交。

## 提交与文档维护

- 一次提交聚焦一个可说明的改动。提交说明描述结果，例如「新增首页导航」。提交前检查差异，排除生成产物、本机配置和无关格式化。
- 修改启动方式、必要配置或跨模块约定时，同步更新 README 或本文。架构决策涉及多个模块、数据迁移或较高替换成本时，在 `docs/` 记录采用的方案、原因和回退方式。
