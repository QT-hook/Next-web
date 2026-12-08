# QT-Hook 全局主题与导航规范

当前版本以根级 `app/` 和 `components/` 组织源码。组件基于仓库安装的 `@ui-sdk/react` 与 `ui-sdk-rhea` 预设，主题使用 `next-themes`，样式使用 Tailwind CSS v4 和语义变量。[项目配置](../components.json)

## 主题与背景

- 根布局只挂载一个主题 Provider 和一个背景容器。首次访问跟随系统，手动切换后由 `next-themes` 保存浏览器偏好。顶栏只保留一个反转按钮，月亮表示下一步切深色，太阳表示下一步切浅色。水合前保留同宽的禁用按钮，站内 `/docs/theme` 说明切换规则，不含额外主题控件。清除已保存的偏好后重新跟随系统。[根布局](../app/layout.tsx) · [主题控件](../components/layout/theme-controls.tsx)
- 背景固定于应用之下，只有装饰用途，不拦截指针。正文保持透明，卡片采用有边框的半透明语义表面，抽屉采用不透明侧栏底色。站内导航共用背景节点，主题通过根元素 class 选择视觉层。[全局样式](../app/globals.css)
- 浅色加载 React Bits `GhostFibers`，深色加载 `Particles`。`ThemeBackground` 在水合并获取 `resolvedTheme` 后，只挂载当前主题的画布；软导航不重建同主题画布。画布沿用设计稿参数：深色 300 粒子与连线，浅色 3 层、72 线束；不启用鼠标跟随或点击爆发。
- 开启 `prefers-reduced-motion` 时不挂载画布；WebGL 2 不可用、初始化失败或上下文丢失时保留静态主题底色。浅色 `/blog/[slug]` 的纤维动效降至 25% 不透明度。[背景实现](../components/layout/theme-background.tsx)

## 顶栏与抽屉

| 规则 | 当前值 |
| --- | --- |
| 顶栏高度 | `--site-header-height` 为 `4.025rem`，变形时外壳占位固定 |
| 药丸尺寸 | 高 `3.45rem`，最大宽 `73.6rem`，窄屏留两侧空隙 |
| 滚动条件 | `scrollY > 24` 时，`/`、`/about`、`/blog` 及后两者的子路径可变形。其他路由保留通栏 |
| 顶栏顺序 | 品牌 → 主导航 → 搜索和主题 → GitHub 和登录 |
| 超窄屏 | 宽度低于 `22.5rem` 时仅显示品牌图标，首页链接仍有可访问名称 |

顶栏使用 `ResizeObserver` 测量四槽位固有宽度与容器净宽。主导航和操作区在紧凑态移出排版并置为 `inert`，内部仍保留可测量宽度。空间恢复时关闭抽屉并显示完整顶栏。窄屏和药丸态的搜索入口收为图标。[顶栏实现](../components/layout/site-header.tsx)

抽屉右侧弹出，由 UI SDK Dialog 管理模态和键盘焦点。导航项使用有边框的实体链接，当前页实色高亮。底部 GitHub 在上、登录在下，两项全宽。普通功能图标用 Lucide，品牌和 GitHub 标识复用仓库 SVG。品牌图标链接到首页；点击旁边的 SignalType 字样或聚焦后按 Enter，会重播动效并返回首页。少于 `22.5rem` 时隐藏字样，减少动态效果时不播放闪烁。[弹层实现](../components/layout/site-dialogs.tsx) · [品牌图标](../components/icons/index.tsx)

## 搜索和页面接入

- 使用搜索按钮或 `Ctrl+K` / `⌘K` 打开，焦点进入输入框。按名称、路径和关键词进行多词匹配。结果是普通站内链接，支持 Tab 和 Enter。正常软导航后关闭弹层，Esc 可取消。[站点索引](../lib/site-navigation.ts)
- 文档中心、博客与关于页的功能、内容存放和维护方式见[内容页面规范](content-pages.md)。搜索同时覆盖站点入口及博客元数据，每次打开时尝试刷新文章索引。仪表盘和登录仍是入口状态页。
- `GITHUB_TOKENS` 与主题、导航无关。将来接入 GitHub 数据时仅在服务端读取。

## React Bits 安装和维护

- [Particles](https://reactbits.dev/backgrounds/particles) 与 [GhostFibers](https://reactbits.dev/backgrounds/ghost-fibers) 源自公开注册表的 `-TS-TW` 版本。源码置于 `components/react-bits/`，生成代码将 `settingsRef` 更新放到 effect 内。升级时先查看 CLI 输出，再保留此调整并复跑检查。
- [SignalType](https://pro.reactbits.dev/docs/components/signal-type) 是授权组件。持有许可证时在项目本地环境配置 `REACTBITS_LICENSE_KEY`，再运行 `bun run shadcn add @reactbits-starter/signal-type-tw`。`components.json` 只包含变量引用。密钥仅用于官方注册表安装，不供浏览器或应用运行时读取。
- `components/react-bits/signal-type.tsx` 由 Git 忽略，避免公开分发 Pro 源码。Next.js 启动或构建时通过 Turbopack 别名自动选用已安装的源码；没有该文件时使用本地字样组件。安装后重启开发服务，发布需要该动效时在构建前完成授权安装。

- [Prism Carousel](https://pro.reactbits.dev/docs/components/prism-carousel) 使用相同的授权安装方式。将 `REACTBITS_LICENSE_KEY` 加入当前终端环境后，运行 `bun x shadcn@latest add @reactbits-starter/prism-carousel-tw`，然后重启开发服务。源码位于 `components/react-bits/prism-carousel.tsx`，首页参数见 [home-carousel.tsx](../app/_components/home-carousel.tsx)。未安装组件时首页会自动收起轮播区域。
- 首页轮播图片放在 `public/images/home/carousel/`，按 `/images/home/carousel/<文件名>` 引用。在 [home-carousel-items.ts](../app/_components/home-carousel-items.ts) 中添加、删除或调整图片顺序，并维护 `alt`、标题和副标题。初始图片沿用 React Bits 的建筑示例图。

## 验收

1. 执行 `bun run lint`、`bun run build`、`bun run typecheck`，再用 `bun run start` 预览生产模式。
2. 用 `320 / 390 / 640 / 1024 / 1440px` 和放大字号检查顶栏。检查品牌与控件的实际间距、焦点顺序、抽屉链接和滚动能力。打开抽屉后扩宽，确认抽屉关闭、导航恢复。
3. 首页下滚超过 24px，检查药丸和收窄的搜索入口。切到文档、仪表盘或登录后保持全宽。短页面可在浏览器调试时临时增加正文高度来验证滚动。
4. 打开搜索并确认输入获得焦点，搜索「主题」进入 `/docs/theme`。验证 Esc、空结果和路由高亮。连续软导航时可对比 `.site-background` 的节点身份。
5. 验证默认系统配色、明暗反转后刷新、清除保存偏好后重新跟随系统，以及减少动态效果。额外验证首屏静态回退、WebGL 不可用时页面可用，以及同主题、不同路由时画布节点复用。
