# Obsidian 自动同步到网站

## 你日常只做这几步

1. 用 Obsidian 打开项目目录 `/home/wslmy/projects/boke`
2. 在 `BlogPosts/` 新建文件，命名为 `YYYY-MM-DD-slug.md`
3. 按模板写 frontmatter + 正文（空行分段）
4. 运行 `npm run build:posts`（或让 CI 自动跑）
5. 提交并推送到 GitHub `main` 分支

推送后 GitHub Actions 会自动部署。

## 单篇文章模板

```md
---
title: 你的文章标题
slug: your-post-slug
category: 深度
author: Crimson
date: 2026-03-23
summary: 一句话摘要
---

第一段正文。

第二段正文。
```

## 规则

- `category` 只能是：`快讯`、`深度`、`书房`
- `slug` 只能用小写字母、数字、短横线（`a-z0-9-`）
- `slug` 必须唯一
- 文件名必须匹配：`YYYY-MM-DD-slug.md`

## 校验命令

```bash
npm run check:posts
```

## 说明

- 构建脚本：`scripts/build-posts-json.mjs`
- 生成目标：`content/posts.json`
- 自动部署工作流：`.github/workflows/deploy.yml`
