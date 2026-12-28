# 参与网站建设

欢迎补充论文和活动、整理学习资料、分享科研代码，也欢迎修正错字或改进网页功能。

## 改哪里

| 想做的事 | 从这里开始 |
| --- | --- |
| 更新论文 | 参考[已有论文](src/content/publications)，附上 DOI 或出版社链接。`year` 填引用年份，`sortDate` 填首次在线日期，只核实到月份时写 `YYYY-MM`。 |
| 发布新闻或活动 | 在[活动目录](src/content/gallery)填写日期、英文标题和同名 `caption`，照片放在[相册目录](src/assets/gallery)。 |
| 更新成员资料 | 编辑[成员文件](src/content/people)，简介写在第二条 `---` 下方。保留文件名和英文署名，避免影响个人页链接和论文匹配。 |
| 更换头像 | 将用于公开展示的小图上传到[头像目录](src/assets/people)，在成员文件的两条 `---` 之间添加或更新 `headshot`。路径写法参考[艾寒冰的成员文件](src/content/people/hanbing-ai.md)。 |
| 分享教程或工具 | 在[学习资源](src/content/resources)中补充说明和链接。 |
| 改进网站功能 | 页面在 [src/pages](src/pages)，通用组件在 [src/components](src/components)，样式在 [src/styles](src/styles)。 |

## 给论文分类

在论文的 `areas` 数组中分别标注研究主题和实际使用的方法。根据研究问题选主题，跨主题论文可多选，纯方法论文可以只填方法。研究方向页和论文筛选共用[同一份分组](src/lib/content.ts)。

- 主题包括地壳地幔结构与构造 `structure-tectonics`、地下介质时变与形变 `temporal-changes`、地震与断层系统 `earthquakes`、极地与行星地球物理 `polar-planetary`。
- 方法包括背景噪声干涉 `ambient-noise`、重力与磁法 `gravity-magnetics`、层析成像与反演 `joint-inversion`、接收函数 `receiver-functions`、机器学习 `machine-learning`。
- 例如，新丰江水库波速变化填 `areas: ["temporal-changes","ambient-noise"]`。仅利用噪声进行静态结构成像的论文不加 `temporal-changes`。切换语言时保留筛选，可分享 `/publications/#temporal-changes+ambient-noise` 这样的组合链接。

## 分享科研代码

小脚本可以上传到 [public/resources](public/resources)，再在相关教程中加上下载链接。例如，仓库中的 [example.sbatch](public/resources/example.sbatch) 在网页上的地址是 `/resources/example.sbatch`。在教程里说明脚本用途、运行环境和一条示例命令。

已有独立仓库的项目可以直接在[软件与工具](src/content/resources/software-tools.md)中添加项目链接和简短介绍。

## 添加教程

在 [学习资源目录](src/content/resources) 新建一个英文短文件名的 Markdown 文件，例如 `my-tool.md`。用下面的内容开头，正文可以直接用中文。

```md
---
title: 我的工具
description: 用一行话介绍工具的用途
section: software
---

这里写使用方法。
```

`software` 归入软件与工具，`notes` 归入论文与会议笔记。不用填 `order`，网站会自动在对应栏目列出新文章。也可以在栏目正文中用 `[我的工具](/resources/my-tool/)` 指定链接位置。

## 同步中英文内容

- 成员的英文简介写在 `src/content/people/`，中文简介放在 `src/i18n/people/` 下的同名 Markdown 文件，仅写正文。两种语言共用姓名、头像、联系方式和论文匹配规则。
- 论文保留正式发表的题名、署名和期刊名。相册标题和照片说明的译文维护在 `src/i18n/gallery.ts`。
- 添加教程时，同时在 `src/i18n/resources/` 新建同名文件。文件头填写英文 `title`、英文 `description` 和中文 `titleZh`，下方写英文正文。分组、排序和下载信息只在原文件中维护。两版的章节层级和顺序保持一致，以便切换时定位到对应章节。站内链接都写原始路径，例如 `/resources/my-tool/`，构建时会给中文资料的页面链接添加前缀。
- 通用文案使用 `locale(Astro.url)` 提供的 `t(英文, 中文)`，站内页面链接用 `link("/people/")`。新增独立页面时，在 `src/pages/zh/[...path].astro` 注册对应页面。成员和资料详情页由集合自动生成。

运行 `npm run build`、`npm run astro -- check`、`node scripts/audit-site-quality.mjs --output site-audit.json` 和 `node scripts/check-gallery-viewer.mjs` 后，分别检查根目录和 `/zh/` 下的页面。不提交本地检查报告。

## 怎么提交

可以在 GitHub 上直接编辑，或用 **Add file → Upload files** 上传文件，也可以请 AI 帮忙。网页改动可以附截图，脚本可以附运行结果。

仓库公开，内容在合并前就能被看到。请确认照片和资料可以公开，去掉照片定位信息、密钥和私人路径。原图、内部组会资料和未公开数据不要上传或发给 AI。

### 偶尔修改，无需邀请

1. 登录 GitHub，点仓库右上角的 **Fork** 创建个人副本。已有副本先用 **Sync fork** 同步。
2. 在副本的 `main` 分支打开文件，点铅笔编辑，用 **Commit changes** 保存。要改多个文件时，在同一分支改完再一起提 PR。
3. 在副本首页点 **Contribute → Open pull request**，确认目标是原仓库 `yilianchun/whuseislab-website` 的 `main` 分支。简单写明改了什么，点 **Create pull request** 提交修改申请（PR）。

如果检查显示等待批准，交给维护者处理即可。维护者合并后，官网会自动更新。

### 长期维护

把 GitHub 用户名私发给仓库管理员，接受邀请后就可以直接在本仓库协作，无需 Fork。

1. 从最新的 `main` 新建分支，修改后向 `main` 提交 PR。
2. 等 **Verify website** 通过，在 **Files changed** 里核对改动，确认无误就可以自行合并。合并后打开官网看一下效果。
