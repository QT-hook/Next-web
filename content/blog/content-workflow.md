---
title: 用 Markdown 发布站点内容
summary: 从一份 Markdown 开始，把同一篇文章同步到列表、阅读页和站内搜索。
publishedAt: '2026-04-18'
category: 工程实践
tags: [Markdown, Bun]
---
## 选择内容组织方式

普通文章可直接保存为 `content/blog/my-post.md`。带配图的文章可以使用 `content/blog/my-post/index.md`，并将图片放在同目录的 `images/` 中。

| 文件 | 用途 |
| --- | --- |
| `index.md` | 正文和可选元数据 |
| `images/` | 与正文一起发布的图片 |

## 更新与验证

保存后刷新博客列表，打开文章确认标题和图片。重新打开搜索弹层，可按标题、分类或标签查找文章。

```bash
bun run dev
```

## 部署

在运行环境提供的内容目录可写且持久化时，应用可即时读取内容。使用不可变部署时，随新构建发布文章及图片。
