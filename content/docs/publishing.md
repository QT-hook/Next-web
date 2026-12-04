## 新建文章

将 `.md` 文件写到 `content/blog/`。单文件名或文章目录名决定 URL；推荐稳定的短 slug，如 `site-theme`。

### 元数据

```yaml
title: 文章标题
publishedAt: '2026-04-19'
category: Next.js
tags: [Markdown, Tailwind CSS]
```

标题、摘要和日期均可省略。缺失标题时读取正文首级标题或文件名；缺失日期时使用文件修改日期。

## 随包图片

将正文命名为 `index.md`，把配图放在同一文章目录下，例如 `images/diagram.webp`，正文用 `![说明](./images/diagram.webp)`。

## 发布验收

确认列表、详情、随包图片和站内搜索指向同一篇内容。不可变部署随版本重新发布；如使用挂载数据盘，让所有实例指向同一份已发布内容。
