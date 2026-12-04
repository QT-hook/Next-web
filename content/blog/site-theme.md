---
title: QT-Hook 的主题与动态背景
summary: 明暗外观、根布局单例和阅读页降噪的设计说明。
publishedAt: '2026-04-19'
category: Next.js
tags: [React Bits, WebGL, Tailwind CSS]
featured: true
---
# QT-Hook 的主题与动态背景

QT-Hook 将主题控制、动态背景和页面内容分开，站内软导航时可以保留当前主题的画布实例。

## 明暗配色

首次访问跟随系统。手动切换后，浏览器保留用户选择。浅色使用 GhostFibers，深色使用 Particles。

## 画布只在根布局挂载

背景是装饰层，不拦截指针。交互组件放在画布上方；页面外层维持透明，阅读卡片提供足够的文字对比度。

```tsx title="app/layout.tsx" {2}
<ThemeProvider>
  <ThemeBackground />
  {children}
</ThemeProvider>
```

## 减少动态效果

> [!TIP]
> 系统启用减少动态效果后，站点保留静态主题底色，并跳过 WebGL 画布。

浅色文章页降低纤维画布透明度，减少长文阅读时的视觉干扰。更多信息见[主题设置](/docs/theme)。
