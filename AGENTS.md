---
description: 仓库开发与版本更新日志维护规范（每次更新完成后必须同步记录版本日志）
---

# 仓库工程规范（AGENTS.md）

在 `/home/zyy/work/game` 仓库中进行任何开发或修改时，必须遵守以下版本记录规范：

1. **每次更新完成后必须记录版本更新**：
   - 每当完成一次用户请求的功能开发、机制调整、剧情/地图扩充、UI 优化或 Bug 修复并通过 `npm run build` 构建校验后，**必须**同步更新根目录下的 `CHANGELOG.md` 与 `package.json`。
2. **版本号与日志格式要求**：
   - 按语义化版本递增 `package.json` 中的 `"version"`（常规功能/关卡/机制迭代递增次版本号 `vX.Y.0`，纯问题修复或微调递增修订号 `vX.Y.Z`）。
   - 在 `CHANGELOG.md` 顶部新增 `## [vX.Y.Z] - YYYY-MM-DD — 版本核心主题摘要` 章节，使用清晰的中文要点列出本次改动涉及的玩法机制、剧情/地图、数值平衡或界面变更。
3. **随代码同步提交发布**：
   - 将更新后的 `CHANGELOG.md` 与 `package.json` 随业务代码一并 `git commit` 并推送到 `origin/main`（触发 GitHub Pages 自动部署更新）。
