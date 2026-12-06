# 更新个人主页的笔记

笔记使用 GitHub Pages。目录、搜索、Markdown 正文和 PDF 书签目录都由浏览器从仓库里的源文件读取。把改动提交到 `main` 后，等待 GitHub Pages 发布即可，平时无需运行构建命令。

## 更新已有笔记

- **网页笔记**：打开 [Markdown 源文件目录](https://github.com/zijianl256-coder/zijianl256-coder.github.io/tree/main/notes/sources)，用 GitHub 的铅笔按钮修改；也可以在笔记正文底部点「在 GitHub 编辑源码」。保留文件名和 `catalogue.json` 中的 `id`，读者仍能用原网址访问新内容。
- **讲义 PDF**：在 [notes 目录](https://github.com/zijianl256-coder/zijianl256-coder.github.io/tree/main/notes)使用 **Add file → Upload files**，上传同名的新 PDF。对于按 PDF 书签显示的讲义，网页目录会随新版 PDF 更新。
- **《四维流形上的规范理论》**：从原 LaTeX 工程重新导出 `gauge-theory/` 的网页正文与目录，并与新的 `gauge-theory.pdf` 一起提交。`catalogue.json` 中的 `reader` 指向网页入口，`file` 指向完整 PDF。保留目录路径、章标识和已有 LaTeX 标签可维持续读与直达链接。
- **找回旧版**：在 GitHub 打开被更新的文件，点 **History** 查看历史提交。

## 新增笔记

1. 网页笔记用 Markdown 存到 `notes/sources/`。PDF 可以存到 `notes/`，也可以放在其子目录。
2. 编辑 [笔记目录配置](https://github.com/zijianl256-coder/zijianl256-coder.github.io/edit/main/notes/catalogue.json)，复制一个现有条目。保留 JSON 的双引号，给新条目一个唯一的短 ID，例如 `curvature`。
3. `kind` 用 `article` 表示 Markdown，用 `book` 表示带目录的 PDF；`file` 填相对于 `notes/` 的文件路径。`title` 和 `description` 填中英文，`topics` 填已有主题 ID，`aliases` 可填英文术语或别名，`related` 可填相关笔记的 ID。
4. 正文可用 `$...$` 输入行内公式，用独占一行的 `$$` 界定行间公式。正文中用 `##` 标记一级章节；章节标题生成目录和锚点。引向另一篇笔记可用 `reader.html?note=条目ID`，相对附件路径以 `notes/` 为基准。
5. 将文件和目录配置一起提交，待发布后查看 [笔记页](https://zijianl256-coder.github.io/notes/)。

笔记是一篇篇独立维护的，网站的中英文切换会切换标题、简介和界面标签。网页笔记正文使用源稿的语言；英文正文可以作为独立条目加入目录。
