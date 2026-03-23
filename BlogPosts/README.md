# BlogPosts 用法

你只需要在这个目录新增 Markdown 文件，运行构建脚本后会自动生成 `content/posts.json`。

## 1. 文件命名

- 建议：`YYYY-MM-DD-slug.md`
- 示例：`2026-03-23-my-new-post.md`

## 2. Frontmatter 必填字段

```md
---
title: 文章标题
slug: your-post-slug
category: 深度
author: Crimson
date: 2026-03-23
summary: 一句话摘要
---
```

`category` 只能是：`快讯`、`深度`、`书房`

## 3. 正文格式

- 用空行分段
- 每个段落会自动进入 `posts.json` 的 `content` 数组

## 4. 生成命令

```bash
npm run build:posts
```

仅校验格式（不写文件）：

```bash
npm run check:posts
```
